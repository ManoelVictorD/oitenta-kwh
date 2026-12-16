#include "meter.h"

#include <cmath>

namespace oitentakwh {
namespace {

double Sanitize(double kwh) {
  if (!std::isfinite(kwh) || kwh <= 0.0) return 0.0;
  return kwh > 100000.0 ? 100000.0 : kwh;
}

}  // namespace

Level LevelFor(double kwh) {
  const double v = Sanitize(kwh);
  if (v >= kFreeLimitKwh) return Level::kEstourou;
  if (v >= 75.0) return Level::kPerigo;
  if (v >= 65.0) return Level::kCuidado;
  if (v >= 50.0) return Level::kAtencao;
  return Level::kTranquilo;
}

double RemainingKwh(double kwh) {
  const double v = Sanitize(kwh);
  return v >= kFreeLimitKwh ? 0.0 : kFreeLimitKwh - v;
}

double ProjectClosing(double kwh, uint32_t elapsed_days, uint32_t cycle_days) {
  const double v = Sanitize(kwh);
  const uint32_t cycle = cycle_days == 0 ? 30 : (cycle_days > 62 ? 62 : cycle_days);
  const uint32_t elapsed = elapsed_days > cycle ? cycle : elapsed_days;
  if (elapsed == 0) return v;
  return (v / static_cast<double>(elapsed)) * static_cast<double>(cycle);
}

double DailyBudget(double kwh, uint32_t elapsed_days, uint32_t cycle_days) {
  const uint32_t cycle = cycle_days == 0 ? 30 : (cycle_days > 62 ? 62 : cycle_days);
  const uint32_t elapsed = elapsed_days > cycle ? cycle : elapsed_days;
  const uint32_t left = cycle - elapsed;
  if (left == 0) return RemainingKwh(kwh);
  return RemainingKwh(kwh) / static_cast<double>(left);
}

uint8_t CycleMeter::CollectCrossings(double before) {
  const double marks[4] = {kThresholds[0], kThresholds[1], kThresholds[2], kFreeLimitKwh};
  uint8_t crossed = 0;
  for (int i = 0; i < 4; ++i) {
    const uint8_t bit = static_cast<uint8_t>(1u << i);
    if (before < marks[i] && kwh_ >= marks[i] && !(fired_mask_ & bit)) {
      fired_mask_ = static_cast<uint8_t>(fired_mask_ | bit);
      crossed = static_cast<uint8_t>(crossed | bit);
    }
  }
  return crossed;
}

uint8_t CycleMeter::AddPowerSample(double watts, uint64_t dt_ms) {
  if (!std::isfinite(watts) || watts < 0.0 || watts > 30000.0 || dt_ms == 0 ||
      dt_ms > 3600000ULL) {
    ++invalid_;
    return 0;
  }
  const double before = kwh_;
  // W * ms -> kWh: /1000 (kW) /3.600.000 (ms por hora)
  kwh_ = Sanitize(kwh_ + (watts * static_cast<double>(dt_ms)) / 3.6e9);
  return CollectCrossings(before);
}

uint8_t CycleMeter::AddPulses(uint32_t pulses, uint32_t pulses_per_kwh) {
  if (pulses == 0 || pulses_per_kwh == 0 || pulses_per_kwh > 100000) {
    ++invalid_;
    return 0;
  }
  const double before = kwh_;
  kwh_ = Sanitize(kwh_ + static_cast<double>(pulses) / static_cast<double>(pulses_per_kwh));
  return CollectCrossings(before);
}

void CycleMeter::SetKwh(double kwh) {
  kwh_ = Sanitize(kwh);
  const double marks[4] = {kThresholds[0], kThresholds[1], kThresholds[2], kFreeLimitKwh};
  for (int i = 0; i < 4; ++i) {
    if (kwh_ >= marks[i]) {
      fired_mask_ = static_cast<uint8_t>(fired_mask_ | (1u << i));
    }
  }
}

void CycleMeter::AdvanceDay() {
  if (elapsed_days_ < cycle_days_) ++elapsed_days_;
}

void CycleMeter::ResetCycle() {
  kwh_ = 0.0;
  elapsed_days_ = 0;
  fired_mask_ = 0;
}

}  // namespace oitentakwh
