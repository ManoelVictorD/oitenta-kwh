// Testes nativos (Unity) da lógica pura do oitenta-kwh.
#include <unity.h>

#include "meter.h"

using namespace oitentakwh;

void setUp() {}
void tearDown() {}

static void test_levels() {
  TEST_ASSERT_EQUAL_INT(static_cast<int>(Level::kTranquilo), static_cast<int>(LevelFor(49.9)));
  TEST_ASSERT_EQUAL_INT(static_cast<int>(Level::kAtencao), static_cast<int>(LevelFor(50.0)));
  TEST_ASSERT_EQUAL_INT(static_cast<int>(Level::kCuidado), static_cast<int>(LevelFor(65.0)));
  TEST_ASSERT_EQUAL_INT(static_cast<int>(Level::kPerigo), static_cast<int>(LevelFor(75.0)));
  TEST_ASSERT_EQUAL_INT(static_cast<int>(Level::kEstourou), static_cast<int>(LevelFor(80.0)));
  TEST_ASSERT_EQUAL_INT(static_cast<int>(Level::kTranquilo), static_cast<int>(LevelFor(-5.0)));
}

static void test_remaining_and_projection() {
  TEST_ASSERT_DOUBLE_WITHIN(0.001, 18.0, RemainingKwh(62.0));
  TEST_ASSERT_DOUBLE_WITHIN(0.001, 0.0, RemainingKwh(95.0));
  TEST_ASSERT_DOUBLE_WITHIN(0.001, 80.0, ProjectClosing(40.0, 15, 30));
  TEST_ASSERT_DOUBLE_WITHIN(0.001, 12.0, ProjectClosing(12.0, 0, 30));
  TEST_ASSERT_DOUBLE_WITHIN(0.001, 2.0, DailyBudget(50.0, 15, 30));
  TEST_ASSERT_DOUBLE_WITHIN(0.001, 10.0, DailyBudget(70.0, 30, 30));
}

static void test_power_integration() {
  CycleMeter meter(30);
  // 1000 W por 1 hora = 1 kWh (amostras de 1 s).
  for (int i = 0; i < 3600; ++i) meter.AddPowerSample(1000.0, 1000);
  TEST_ASSERT_DOUBLE_WITHIN(0.001, 1.0, meter.kwh());
}

static void test_thresholds_fire_once() {
  CycleMeter meter(30);
  meter.SetKwh(49.0);
  const uint8_t first = meter.AddPulses(2000, 1000);  // +2 kWh -> 51
  TEST_ASSERT_EQUAL_UINT8(0x1, first);
  const uint8_t again = meter.AddPulses(1000, 1000);  // 52, sem recruzar
  TEST_ASSERT_EQUAL_UINT8(0x0, again);
  const uint8_t jump = meter.AddPulses(30000, 1000);  // 82: cruza 65/75/80
  TEST_ASSERT_EQUAL_UINT8(0xE, jump);
  TEST_ASSERT_EQUAL_UINT8(0xF, meter.fired_mask());
}

static void test_set_kwh_marks_fired() {
  CycleMeter meter(30);
  meter.SetKwh(70.0);
  TEST_ASSERT_EQUAL_UINT8(0x3, meter.fired_mask());  // 50 e 65 já passados
  TEST_ASSERT_EQUAL_UINT8(0x0, meter.AddPulses(1000, 1000));
}

static void test_invalid_samples() {
  CycleMeter meter(30);
  TEST_ASSERT_EQUAL_UINT8(0, meter.AddPowerSample(-100.0, 1000));
  TEST_ASSERT_EQUAL_UINT8(0, meter.AddPowerSample(1000.0, 0));
  TEST_ASSERT_EQUAL_UINT8(0, meter.AddPowerSample(99999.0, 1000));
  TEST_ASSERT_EQUAL_UINT8(0, meter.AddPulses(10, 0));
  TEST_ASSERT_EQUAL_UINT32(4, meter.invalid_samples());
  TEST_ASSERT_DOUBLE_WITHIN(0.001, 0.0, meter.kwh());
}

static void test_reset_cycle() {
  CycleMeter meter(30);
  meter.SetKwh(82.0);
  meter.AdvanceDay();
  meter.ResetCycle();
  TEST_ASSERT_DOUBLE_WITHIN(0.001, 0.0, meter.kwh());
  TEST_ASSERT_EQUAL_UINT32(0, meter.elapsed_days());
  TEST_ASSERT_EQUAL_UINT8(0, meter.fired_mask());
}

static void test_cycle_days_clamped() {
  CycleMeter zero(0);
  TEST_ASSERT_EQUAL_UINT32(30, zero.cycle_days());
  CycleMeter huge(500);
  TEST_ASSERT_EQUAL_UINT32(62, huge.cycle_days());
  for (int i = 0; i < 100; ++i) zero.AdvanceDay();
  TEST_ASSERT_EQUAL_UINT32(30, zero.elapsed_days());
}

int main(int, char**) {
  UNITY_BEGIN();
  RUN_TEST(test_levels);
  RUN_TEST(test_remaining_and_projection);
  RUN_TEST(test_power_integration);
  RUN_TEST(test_thresholds_fire_once);
  RUN_TEST(test_set_kwh_marks_fired);
  RUN_TEST(test_invalid_samples);
  RUN_TEST(test_reset_cycle);
  RUN_TEST(test_cycle_days_clamped);
  return UNITY_END();
}
