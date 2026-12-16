// Fuzz leve (baseline A46): entrada hostil nunca quebra a lógica nem
// produz número fora do domínio físico. Valores gerados em tempo de
// execução — nenhum fixture com segredo ou URI com userinfo commitado.
import { describe, expect, it } from "vitest";
import { levelFor, projectClosing, sanitizeKwh } from "./cycle.js";
import { SimulatorEngine } from "./engine.js";
import { parseTelemetry } from "./telemetry.js";

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

describe("fuzz da lógica do ciclo", () => {
  it("10 mil entradas aleatórias ficam no domínio", () => {
    const rand = rng(20261216);
    const levels = new Set(["tranquilo", "atencao", "cuidado", "perigo", "estourou"]);
    for (let i = 0; i < 10_000; i++) {
      const raw = (rand() - 0.2) * 10 ** (rand() * 8);
      const v = sanitizeKwh(raw);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(100_000);
      expect(levels.has(levelFor(raw))).toBe(true);
      const p = projectClosing(raw, Math.floor(rand() * 90) - 10, Math.floor(rand() * 90));
      expect(Number.isFinite(p)).toBe(true);
      expect(p).toBeGreaterThanOrEqual(0);
    }
  });

  it("motor aguenta sequência hostil sem NaN", () => {
    const rand = rng(42);
    const e = new SimulatorEngine(30);
    for (let i = 0; i < 1000; i++) {
      e.addKwh((rand() - 0.5) * 200);
      e.addUsage(rand() * 50_000 - 1000, rand() * 5000 - 100);
      e.advanceDays(Math.floor(rand() * 5) - 1);
    }
    const s = e.snapshot();
    expect(Number.isFinite(s.kwh)).toBe(true);
    expect(s.elapsedDays).toBeLessThanOrEqual(30);
  });

  it("telemetria hostil nunca lança exceção", () => {
    const hostile: unknown[] = [
      null, undefined, 42, "{}", '{"kwh":"oitenta"}', '{"kwh":1e999}',
      '{"kwh":10,"cycleDay":"x","wattsNow":-5}',
      { kwh: Number.NaN }, { kwh: 10, cycleDays: -3, cycleDay: 999 },
    ];
    for (const h of hostile) {
      expect(() => parseTelemetry(h)).not.toThrow();
    }
    const clamped = parseTelemetry({ kwh: 10, cycleDays: -3, cycleDay: 999 });
    expect(clamped?.cycleDays).toBe(1);
    expect(clamped?.cycleDay).toBe(1);
  });
});
