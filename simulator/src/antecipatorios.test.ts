// Testes antecipatórios (A109): metamórfico, golden e combinatorial.
import { describe, expect, it } from "vitest";
import { APPLIANCES, dailyKwh, guidance } from "./appliances.js";
import { FREE_LIMIT_KWH, remainingKwh } from "./cycle.js";

describe("antecipatório metamórfico: mais horas nunca reduz consumo", () => {
  it("dobrar horas dobra ou mantém o consumo diário", () => {
    const items = APPLIANCES.slice(0, 4).map((a) => ({ applianceId: a.id, hoursPerDay: 2 }));
    const dobro = items.map((i) => ({ ...i, hoursPerDay: 4 }));
    expect(dailyKwh(dobro)).toBeGreaterThanOrEqual(dailyKwh(items));
    expect(dailyKwh(dobro)).toBeCloseTo(dailyKwh(items) * 2, 6);
  });
});

describe("antecipatório golden: teto de 80 kWh", () => {
  it("restante zera no teto e nunca fica negativo", () => {
    expect(FREE_LIMIT_KWH).toBe(80);
    expect(remainingKwh(80)).toBe(0);
    expect(remainingKwh(120)).toBe(0);
    expect(remainingKwh(41.6)).toBeCloseTo(38.4, 6);
  });
});

describe("antecipatório combinatorial: guia ordenado por economia", () => {
  it("guia vem em ordem decrescente de consumo por ciclo", () => {
    const items = APPLIANCES.map((a) => ({ applianceId: a.id, hoursPerDay: a.typicalHoursPerDay }));
    const guia = guidance(items, 30);
    const consumos = guia.map((g) => g.kwhPerCycle);
    expect(consumos).toEqual([...consumos].sort((a, b) => b - a));
  });
});
