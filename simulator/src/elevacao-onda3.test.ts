// Elevação onda 3 (16/12/2026): snapshot do ciclo, limites, performance
// e innerHTML seguro do painel (A88).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FREE_LIMIT_KWH, levelFor, percentOfLimit, projectClosing, remainingKwh } from "./cycle.js";

describe("elevação onda 3", () => {
  it("snapshot do ciclo", () => {
    expect({
      limite: FREE_LIMIT_KWH,
      nivel75: levelFor(75),
      nivel80: levelFor(80),
      restante90: remainingKwh(90),
      pct40: percentOfLimit(40),
      projecao: projectClosing(40, 15, 30),
    }).toMatchSnapshot();
    expect(FREE_LIMIT_KWH).toBe(80);
    expect(levelFor(75)).toBe("perigo");
    expect(remainingKwh(90)).toBe(0);
  });

  it("painel sem innerHTML com interpolação sem escape na atribuição", () => {
    const main = readFileSync(new URL("../../web/src/main.ts", import.meta.url), "utf8");
    const perigosas = main
      .split("\n")
      .filter((l) => /\.innerHTML\s*\+?=/.test(l) && l.includes("${"));
    expect(perigosas).toEqual([]);
    expect(main).toContain("function esc(");
  });

  it("performance do motor (p95)", () => {
    const tempos: number[] = [];
    for (let i = 0; i < 200; i++) {
      const t0 = performance.now();
      projectClosing(63.5, 17, 30);
      tempos.push(performance.now() - t0);
    }
    tempos.sort((a, b) => a - b);
    expect(tempos[Math.floor(tempos.length * 0.95) - 1]).toBeLessThan(100);
  });
});
