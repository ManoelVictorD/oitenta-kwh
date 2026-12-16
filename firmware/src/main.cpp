// oitenta-kwh — firmware ESP32 (framework Arduino, PlatformIO).
//
// Guardião do teto gratuito da Tarifa Social (80 kWh/ciclo,
// Lei 15.235/2025): lê a corrente da casa por sensor ISOLADO
// (SCT-013 abraçadeira) ou o pulso do medidor, acumula o kWh do
// ciclo, projeta o fechamento e alerta em 50/65/75/80 kWh com
// LED + buzzer e, se houver Wi-Fi, telemetria só na rede de casa
// (MQTT/webhook local). Sem rede, tudo funciona igual.
//
// SEGURANÇA ELÉTRICA: nunca ligue o ESP32 direto na rede elétrica.
// O SCT-013 abraça o fio isolado; a entrada de pulso é óptica ou
// contato seco. Ver docs/fiacao.md. Medição indicativa, não
// oficial da distribuidora — quem mede para a conta é o medidor dela.

#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <PubSubClient.h>
#include <Preferences.h>

#include "meter.h"

#if __has_include("secrets.h")
#include "secrets.h"
#else
#define WIFI_SSID ""
#define WIFI_PASSWORD ""
#define MQTT_BROKER "192.168.0.100"
#define MQTT_PORT 1883
#define MQTT_USER ""
#define MQTT_PASSWORD ""
#define ALERT_WEBHOOK_URL ""
#define DEVICE_NAME "casa"
#define MAINS_VOLTAGE 127
#define PULSES_PER_KWH 1000
#endif

namespace {

// Pinos (ver docs/fiacao.md)
constexpr int kPinCurrentAdc = 34;  // SCT-013 via divisor + capacitor (ADC1)
constexpr int kPinPulse = 27;       // pulso do medidor (contato seco/óptico)
constexpr int kPinLedGreen = 25;
constexpr int kPinLedYellow = 26;
constexpr int kPinLedRed = 14;
constexpr int kPinBuzzer = 32;
constexpr int kPinButton = 33;      // segurar 3 s = virar o ciclo

constexpr uint32_t kSampleMs = 1000;
constexpr uint32_t kPublishMs = 60000;
constexpr double kAdcMidpoint = 2048.0;   // 12 bits, polarizado em Vcc/2
constexpr double kAmpsPerCount = 0.02;    // calibrar: SCT-013-030 + burden

oitentakwh::CycleMeter meter(30);
Preferences prefs;
WiFiClient wifi_client;
PubSubClient mqtt(wifi_client);

volatile uint32_t pulse_count = 0;
uint64_t last_sample_ms = 0;
uint64_t last_publish_ms = 0;
uint64_t day_anchor_ms = 0;
uint64_t button_since_ms = 0;
bool button_was_down = false;

void IRAM_ATTR OnPulse() { ++pulse_count; }

bool IsLocalUrl(const char* url) {
  // Webhook só para a rede de casa: nada sai para a internet.
  String u(url);
  return u.startsWith("http://192.168.") || u.startsWith("http://10.") ||
         u.startsWith("http://172.16.") || u.startsWith("http://172.17.") ||
         u.startsWith("http://172.18.") || u.startsWith("http://172.19.") ||
         u.startsWith("http://172.2") || u.startsWith("http://172.30.") ||
         u.startsWith("http://172.31.") || u.startsWith("http://localhost");
}

void SaveState() {
  prefs.begin("oitenta", false);
  prefs.putDouble("kwh", meter.kwh());
  prefs.putUInt("day", meter.elapsed_days());
  prefs.putUChar("fired", meter.fired_mask());
  prefs.end();
}

void RestoreState() {
  prefs.begin("oitenta", true);
  const double kwh = prefs.getDouble("kwh", 0.0);
  const uint32_t day = prefs.getUInt("day", 0);
  prefs.end();
  meter.SetKwh(kwh);
  for (uint32_t i = 0; i < day && i < 62; ++i) meter.AdvanceDay();
}

void Beep(int times, int ms) {
  for (int i = 0; i < times; ++i) {
    digitalWrite(kPinBuzzer, HIGH);
    delay(ms);
    digitalWrite(kPinBuzzer, LOW);
    delay(ms);
  }
}

void UpdateLeds() {
  using oitentakwh::Level;
  const Level level = meter.level();
  digitalWrite(kPinLedGreen, level == Level::kTranquilo ? HIGH : LOW);
  digitalWrite(kPinLedYellow,
               (level == Level::kAtencao || level == Level::kCuidado) ? HIGH : LOW);
  digitalWrite(kPinLedRed,
               (level == Level::kPerigo || level == Level::kEstourou) ? HIGH : LOW);
}

double ReadWatts() {
  // RMS simples de 200 amostras do ADC em ~200 ms.
  double sum_sq = 0.0;
  constexpr int kSamples = 200;
  for (int i = 0; i < kSamples; ++i) {
    const double centered = static_cast<double>(analogRead(kPinCurrentAdc)) - kAdcMidpoint;
    sum_sq += centered * centered;
    delayMicroseconds(1000);
  }
  const double rms_counts = sqrt(sum_sq / kSamples);
  const double amps = rms_counts * kAmpsPerCount;
  const double watts = amps * static_cast<double>(MAINS_VOLTAGE);
  // Ruído de fundo abaixo de 5 W é tratado como zero.
  return watts < 5.0 ? 0.0 : watts;
}

String TelemetryJson(double watts_now) {
  char buf[160];
  snprintf(buf, sizeof(buf),
           "{\"kwh\":%.3f,\"cycleDay\":%u,\"cycleDays\":%u,\"wattsNow\":%.0f}",
           meter.kwh(), meter.elapsed_days(), meter.cycle_days(), watts_now);
  return String(buf);
}

void Publish(double watts_now, uint8_t crossed_mask) {
  if (WiFi.status() != WL_CONNECTED) return;
  const String payload = TelemetryJson(watts_now);
  if (mqtt.connected()) {
    mqtt.publish("oitenta-kwh/telemetria", payload.c_str());
    if (crossed_mask != 0) {
      mqtt.publish("oitenta-kwh/alerta", payload.c_str());
    }
  }
  if (crossed_mask != 0 && strlen(ALERT_WEBHOOK_URL) > 0 && IsLocalUrl(ALERT_WEBHOOK_URL)) {
    HTTPClient http;
    http.setTimeout(3000);
    if (http.begin(ALERT_WEBHOOK_URL)) {
      http.addHeader("Content-Type", "application/json");
      http.POST(payload);
      http.end();
    }
  }
}

void OnCrossed(uint8_t mask, double watts_now) {
  if (mask == 0) return;
  // 50: 1 bipe curto · 65: 2 · 75: 3 · 80: 5 longos.
  if (mask & 0x8) Beep(5, 300);
  else if (mask & 0x4) Beep(3, 200);
  else if (mask & 0x2) Beep(2, 200);
  else Beep(1, 150);
  SaveState();
  Publish(watts_now, mask);
}

void ConnectNetwork() {
  if (strlen(WIFI_SSID) == 0) return;  // modo 100% local
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  mqtt.setServer(MQTT_BROKER, MQTT_PORT);
}

void EnsureMqtt() {
  if (WiFi.status() != WL_CONNECTED || mqtt.connected()) return;
  const String client_id = String("oitenta-kwh-") + DEVICE_NAME;
  if (strlen(MQTT_USER) > 0) {
    mqtt.connect(client_id.c_str(), MQTT_USER, MQTT_PASSWORD);
  } else {
    mqtt.connect(client_id.c_str());
  }
}

}  // namespace

void setup() {
  pinMode(kPinLedGreen, OUTPUT);
  pinMode(kPinLedYellow, OUTPUT);
  pinMode(kPinLedRed, OUTPUT);
  pinMode(kPinBuzzer, OUTPUT);
  pinMode(kPinPulse, INPUT_PULLUP);
  pinMode(kPinButton, INPUT_PULLUP);
  analogReadResolution(12);
  attachInterrupt(digitalPinToInterrupt(kPinPulse), OnPulse, FALLING);
  RestoreState();
  UpdateLeds();
  ConnectNetwork();
  last_sample_ms = millis();
  day_anchor_ms = millis();
}

void loop() {
  const uint64_t now = millis();
  EnsureMqtt();
  mqtt.loop();

  // Botão segurado por 3 s: vira o ciclo (leitura nova da distribuidora).
  const bool button_down = digitalRead(kPinButton) == LOW;
  if (button_down && !button_was_down) button_since_ms = now;
  if (button_down && now - button_since_ms >= 3000) {
    meter.ResetCycle();
    SaveState();
    Beep(2, 120);
    button_since_ms = now + 100000;  // não repete enquanto segurar
  }
  button_was_down = button_down;

  // Um dia de ciclo a cada 24 h de relógio monotônico.
  if (now - day_anchor_ms >= 86400000ULL) {
    day_anchor_ms = now;
    meter.AdvanceDay();
    SaveState();
  }

  if (now - last_sample_ms >= kSampleMs) {
    const uint64_t dt = now - last_sample_ms;
    last_sample_ms = now;
    const double watts = ReadWatts();
    uint8_t crossed = meter.AddPowerSample(watts, dt);
    noInterrupts();
    const uint32_t pulses = pulse_count;
    pulse_count = 0;
    interrupts();
    if (pulses > 0 && PULSES_PER_KWH > 0) {
      crossed = static_cast<uint8_t>(crossed | meter.AddPulses(pulses, PULSES_PER_KWH));
    }
    UpdateLeds();
    OnCrossed(crossed, watts);
    if (now - last_publish_ms >= kPublishMs) {
      last_publish_ms = now;
      Publish(watts, 0);
      SaveState();
    }
  }
  delay(10);
}
