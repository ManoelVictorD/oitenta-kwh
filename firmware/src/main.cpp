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
#include "esp09_guard.h"
#include "esp09_ota.h"
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <PubSubClient.h>
#include <Preferences.h>
#include <mbedtls/md.h>
#include <esp_task_wdt.h>

#include "local_url.h"
#include "mqtt_guard.h"
#include "meter.h"
#include "monotonic.h"

#if __has_include("secrets.h")
#include "secrets.h"
#else
#define WIFI_SSID ""
#define WIFI_PASSWORD ""
#define MQTT_BROKER "192.168.0.100"
#define MQTT_PORT 8883
#define MQTT_USER ""
#define MQTT_PASSWORD ""
// Padrão seguro (ESP-09): MQTT_TLS 1 = TLS (porta 8883) com
// MQTT_CA_CERT e credencial obrigatórios (fail-closed: sem CA ou sem
// credencial, não conecta). Texto claro 1883 só na bancada local
// explícita (MQTT_BENCH_PLAINTEXT_LOCAL 1, sem credencial/comando).
#define MQTT_TLS 1
#define MQTT_CA_CERT ""
#define MQTT_BENCH_PLAINTEXT_LOCAL 0
#define ALERT_WEBHOOK_URL ""
// Segredo do webhook: se configurado, todo POST leva
// X-Oitenta-Signature: sha256=<HMAC-SHA256 do corpo> e nada sai
// sem assinatura (fail-closed). O receptor confere o HMAC.
#define ALERT_WEBHOOK_SECRET ""
#define DEVICE_NAME "casa"
#define MAINS_VOLTAGE 127
#define PULSES_PER_KWH 1000
#endif

// secrets.h antigo (sem os campos novos): o padrão é SEGURO (TLS
// ligado); sem CA/credencial o MQTT é recusado e o alerta local segue.
#ifndef MQTT_TLS
#define MQTT_TLS 1
#endif
#ifndef MQTT_CA_CERT
#define MQTT_CA_CERT ""
#endif
#ifndef MQTT_BENCH_PLAINTEXT_LOCAL
#define MQTT_BENCH_PLAINTEXT_LOCAL 0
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
WiFiClientSecure wifi_client_secure;
PubSubClient mqtt(wifi_client);
bool mqtt_blocked = false;  // config recusada (padrão seguro ESP-09: sem CA/credencial = sem MQTT)
uint64_t last_mqtt_attempt_ms = 0;
uint32_t mqtt_backoff_ms = 5000;
oitentakwh::MonotonicClock monotonic;

volatile uint32_t pulse_count = 0;
uint64_t last_sample_ms = 0;
uint64_t last_publish_ms = 0;
uint64_t day_anchor_ms = 0;
uint64_t button_since_ms = 0;
bool button_was_down = false;

void IRAM_ATTR OnPulse() { ++pulse_count; }

// HMAC-SHA256 do corpo do webhook (hex). false = não assinar =
// não enviar quando há segredo configurado (fail-closed).
bool WebhookSignature(const String& payload, String* out_hex) {
  uint8_t mac[32];
  const mbedtls_md_info_t* info =
      mbedtls_md_info_from_type(MBEDTLS_MD_SHA256);
  if (info == nullptr) return false;
  const int rc = mbedtls_md_hmac(
      info, reinterpret_cast<const uint8_t*>(ALERT_WEBHOOK_SECRET),
      strlen(ALERT_WEBHOOK_SECRET),
      reinterpret_cast<const uint8_t*>(payload.c_str()), payload.length(),
      mac);
  if (rc != 0) return false;
  char hex[65];
  for (int i = 0; i < 32; ++i) {
    snprintf(hex + i * 2, 3, "%02x", mac[i]);
  }
  *out_hex = String(hex);
  return true;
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
  if (crossed_mask != 0 && strlen(ALERT_WEBHOOK_URL) > 0 &&
      oitentakwh::IsLocalUrl(ALERT_WEBHOOK_URL)) {
    String signature;
    const bool secret_set = strlen(ALERT_WEBHOOK_SECRET) > 0;
    // Fail-closed: segredo configurado e assinatura impossível =
    // webhook não sai sem assinatura.
    if (secret_set && !WebhookSignature(payload, &signature)) return;
    HTTPClient http;
    http.setTimeout(3000);
    if (http.begin(ALERT_WEBHOOK_URL)) {
      http.addHeader("Content-Type", "application/json");
      if (secret_set) {
        http.addHeader("X-Oitenta-Signature", String("sha256=") + signature);
      }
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
  // Padrão seguro (ESP-09): TLS 8883 com CA + credencial, fail-closed.
  // Bancada em claro explícita: broker local, sem credencial/comando.
  const oitentakwh::MqttTransport transport =
      oitentakwh::MqttTransportDecision(
          MQTT_TLS != 0, MQTT_BENCH_PLAINTEXT_LOCAL != 0,
          strlen(MQTT_CA_CERT) > 0, strlen(MQTT_USER) > 0,
          strlen(MQTT_PASSWORD) > 0, oitentakwh::IsLocalHost(MQTT_BROKER),
          MQTT_PORT);
  if (transport == oitentakwh::MqttTransport::kRefused) {
    mqtt_blocked = true;
    Serial.println(
        "oitenta-kwh: MQTT recusado — padrão seguro é TLS 8883 com "
        "MQTT_CA_CERT e MQTT_USER/MQTT_PASSWORD (sem setInsecure).");
    return;
  }
  if (transport == oitentakwh::MqttTransport::kTls) {
    wifi_client_secure.setCACert(MQTT_CA_CERT);
    mqtt.setClient(wifi_client_secure);
  } else {
    Serial.println(
        "oitenta-kwh: BANCADA MQTT em texto claro (1883, sem "
        "credencial/comando) — modo inseguro, só para teste local.");
  }
  mqtt.setServer(MQTT_BROKER, MQTT_PORT);
}

void EnsureMqtt(uint64_t now_ms) {
  if (mqtt_blocked || WiFi.status() != WL_CONNECTED || mqtt.connected()) {
    return;
  }
  // Backoff: broker fora do ar não vira tentativa a cada volta do
  // loop (connect bloqueante travaria a amostragem).
  if (now_ms - last_mqtt_attempt_ms < mqtt_backoff_ms) return;
  last_mqtt_attempt_ms = now_ms;
  const String client_id = String("oitenta-kwh-") + DEVICE_NAME;
  // LWT (ESP-09): queda do aparelho vira "offline" retido no broker;
  // ao conectar, "online" retido substitui.
  const bool ok = strlen(MQTT_USER) > 0
                      ? mqtt.connect(client_id.c_str(), MQTT_USER,
                                     MQTT_PASSWORD, "oitenta-kwh/status",
                                     1, true, "offline")
                      : mqtt.connect(client_id.c_str(),
                                     "oitenta-kwh/status", 1, true,
                                     "offline");
  if (ok) mqtt.publish("oitenta-kwh/status", "online", true);
  mqtt_backoff_ms = ok ? 5000
                       : (mqtt_backoff_ms < 300000 ? mqtt_backoff_ms * 2
                                                   : 300000);
}

}  // namespace

// ESP-09 (2026-12-21): sequencia monotonica de versao persistida em
// NVS (anti-rollback). Downgrade detectado na partida fica registrado
// e sinalizado; a recusa na instalacao exige OTA assinado A/B e
// secure boot em hardware, aberto nomeado em docs/ESPECIALISTAS.md.
// O alerta local nunca e desligado por isto: aparelho de seguranca
// mudo e pior que aparelho em versao antiga sinalizada.
static constexpr uint32_t kFirmwareSeqEsp09 = 2;
static bool g_downgrade_detectado_esp09 = false;
static void VerificarAntiRollbackEsp09() {
  Preferences prefs_esp09;
  prefs_esp09.begin("esp09", false);
  const uint32_t persistida = prefs_esp09.getUInt("fw_seq", 0);
  if (oitentakwh::DecidirVersao(kFirmwareSeqEsp09, persistida) ==
      oitentakwh::DecisaoVersao::kDowngradeRecusado) {
    g_downgrade_detectado_esp09 = true;
    Serial.println("ESP-09: downgrade recusado, sequencia persistida maior");
  }
  // A sequencia persistida so avanca na confirmacao de saude da
  // imagem (Esp09OtaSaudeTick no loop): imagem nova que nao
  // confirma retorna a anterior sem virar downgrade.
  prefs_esp09.end();
  Serial.printf("ESP-09: sequencia %u, downgrade detectado: %s\n",
                static_cast<unsigned>(kFirmwareSeqEsp09),
                g_downgrade_detectado_esp09 ? "sim" : "nao");
}

void setup() {
  VerificarAntiRollbackEsp09();
  Serial.begin(115200);  // log de recusa de configuração (sem segredo)
  // Watchdog de tarefa (ESP-09): loop travado por mais de 30 s reinicia
  // o aparelho em vez de congelar o alerta local em silencio.
  esp_task_wdt_init(30, true);
  esp_task_wdt_add(nullptr);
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
  const uint64_t now = monotonic.Update(millis());
  last_sample_ms = now;
  day_anchor_ms = now;
}

void loop() {
  oitentakwh::ota_aparelho::Esp09OtaSaudeTick(kFirmwareSeqEsp09);
  esp_task_wdt_reset();
  // Monotônico de 64 bits: millis() cru vira aos ~49,7 dias.
  const uint64_t now = monotonic.Update(millis());
  EnsureMqtt(now);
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
