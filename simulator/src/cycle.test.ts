import { describe, expect, it } from "vitest";
import {
  FREE_LIMIT_KWH,
  crossedThresholds,
  dailyBudget,
  dailyRate,
  daysUntilLimit,
  excessKwh,
  formatKwh,
  levelFor,
  nextThreshold,
  percentOfLimit,
  projectClosing,
  remainingKwh,
  sanitizeKwh,
} from "./cycle.js";

describe("níveis de alerta", () => {
  it("tranquilo abaixo de 50", () => expect(levelFor(49.9)).toBe("tranquilo"));
  it("atencao em 50", () => expect(levelFor(50)).toBe("atencao"));
  it("cuidado em 65", () => expect(levelFor(65)).toBe("cuidado"));
  it("perigo em 75", () => expect(levelFor(75)).toBe("perigo"));
  it("estourou em 80", () => expect(levelFor(80)).toBe("estourou"));
  it("estourou acima de 80", () => expect(levelFor(120)).toBe("estourou"));
  it("zero é tranquilo", () => expect(levelFor(0)).toBe("tranquilo"));
});

describe("restante e excedente", () => {
  it("restante de 62 é 18", () => expect(remainingKwh(62)).toBe(18));
  it("restante nunca negativo", () => expect(remainingKwh(95)).toBe(0));
  it("excedente de 95 é 15", () => expect(excessKwh(95)).toBe(15));
  it("excedente dentro do teto é 0", () => expect(excessKwh(10)).toBe(0));
  it("percentual de 40 é 50%", () => expect(percentOfLimit(40)).toBe(50));
  it("percentual de 80 é 100%", () => expect(percentOfLimit(FREE_LIMIT_KWH)).toBe(100));
});

describe("projeção e ritmo", () => {
  it("40 kWh em 15 de 30 dias projeta 80", () => expect(projectClosing(40, 15, 30)).toBe(80));
  it("30 kWh em 10 de 30 dias projeta 90 (estoura)", () => expect(projectClosing(30, 10, 30)).toBe(90));
  it("dia 0 não extrapola", () => expect(projectClosing(12, 0, 30)).toBe(12));
  it("ritmo diário", () => expect(dailyRate(30, 10)).toBe(3));
  it("ritmo sem dias é 0", () => expect(dailyRate(30, 0)).toBe(0));
  it("orçamento diário reparte o restante", () => expect(dailyBudget(50, 15, 30)).toBe(2));
  it("orçamento no fim do ciclo devolve o restante", () => expect(dailyBudget(70, 30, 30)).toBe(10));
  it("dias até o teto no ritmo atual", () => expect(daysUntilLimit(50, 10)).toBe(6));
  it("sem ritmo, sem previsão", () => expect(daysUntilLimit(0, 10)).toBeNull());
  it("já estourou, sem previsão", () => expect(daysUntilLimit(85, 10)).toBeNull());
});

describe("marcos", () => {
  it("próximo marco de 40 é 50", () => expect(nextThreshold(40)).toBe(50));
  it("próximo marco de 70 é 75", () => expect(nextThreshold(70)).toBe(75));
  it("próximo marco de 78 é o teto", () => expect(nextThreshold(78)).toBe(80));
  it("depois do teto não há marco", () => expect(nextThreshold(90)).toBeNull());
  it("cruzamento simples", () => expect(crossedThresholds(48, 52)).toEqual([50]));
  it("cruzamento duplo num salto", () => expect(crossedThresholds(60, 80)).toEqual([65, 75, 80]));
  it("sem cruzamento andando para trás", () => expect(crossedThresholds(70, 60)).toEqual([]));
  it("parado no marco não recruza", () => expect(crossedThresholds(50, 55)).toEqual([]));
});

describe("saneamento e formato", () => {
  it("NaN vira 0", () => expect(sanitizeKwh(Number.NaN)).toBe(0));
  it("negativo vira 0", () => expect(sanitizeKwh(-5)).toBe(0));
  it("texto vira 0", () => expect(sanitizeKwh("62")).toBe(0));
  it("absurdo tem teto físico", () => expect(sanitizeKwh(1e12)).toBe(100_000));
  it("formato pt-BR", () => expect(formatKwh(62.44)).toBe("62,4 kWh"));
});
