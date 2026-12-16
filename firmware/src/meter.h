// oitenta-kwh — lógica pura do guardião do teto (espelho do
// simulador em simulator/src/cycle.ts + engine.ts). Sem Arduino:
// testável nativo com Unity.
//
// SEGURANÇA ELÉTRICA: a corrente é lida por sensor ISOLADO
// (SCT-013 abraçadeira ou pulso óptico do medidor — ver
// docs/fiacao.md). NUNCA ligue o ESP32 direto na rede elétrica.
// Medição indicativa, não oficial da distribuidora.
#pragma once

#include <cstdint>

namespace oitentakwh {

constexpr double kFreeLimitKwh = 80.0;
constexpr double kThresholds[3] = {50.0, 65.0, 75.0};

enum class Level : uint8_t {
  kTranquilo,
  kAtencao,   // >= 50 kWh
  kCuidado,   // >= 65 kWh
  kPerigo,    // >= 75 kWh
  kEstourou,  // >= 80 kWh
};

Level LevelFor(double kwh);
double RemainingKwh(double kwh);
double ProjectClosing(double kwh, uint32_t elapsed_days, uint32_t cycle_days);
double DailyBudget(double kwh, uint32_t elapsed_days, uint32_t cycle_days);

// Acumulador do ciclo: integra potência (W) ao longo do tempo e
// também aceita pulsos do medidor (ex.: 1000 imp/kWh). Cada marco
// de alerta dispara uma única vez por ciclo.
class CycleMeter {
 public:
  explicit CycleMeter(uint32_t cycle_days = 30)
      : cycle_days_(cycle_days == 0 ? 30 : (cycle_days > 62 ? 62 : cycle_days)) {}

  // Integra uma amostra de potência. dt_ms é o tempo desde a amostra
  // anterior. Devolve máscara de marcos cruzados nesta amostra:
  // bit0=50, bit1=65, bit2=75, bit3=80.
  uint8_t AddPowerSample(double watts, uint64_t dt_ms);

  // Pulso do medidor: pulses_per_kwh típico 1000 (conferir na placa
  // do medidor). Devolve a mesma máscara de marcos.
  uint8_t AddPulses(uint32_t pulses, uint32_t pulses_per_kwh);

  // Leitura manual de correção (botão/app): ajusta o acumulado sem
  // disparar marcos já passados.
  void SetKwh(double kwh);

  void AdvanceDay();
  void ResetCycle();

  double kwh() const { return kwh_; }
  uint32_t elapsed_days() const { return elapsed_days_; }
  uint32_t cycle_days() const { return cycle_days_; }
  Level level() const { return LevelFor(kwh_); }
  uint8_t fired_mask() const { return fired_mask_; }
  uint32_t invalid_samples() const { return invalid_; }

 private:
  uint8_t CollectCrossings(double before);

  uint32_t cycle_days_;
  uint32_t elapsed_days_ = 0;
  double kwh_ = 0.0;
  uint8_t fired_mask_ = 0;
  uint32_t invalid_ = 0;
};

}  // namespace oitentakwh
