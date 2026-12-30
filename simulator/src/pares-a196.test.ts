import { describe, expect, it } from "vitest";
import { SimulatorEngine } from "./engine.js";

// A196 ESP-14: pares de valores dos parâmetros que interagem no motor
// (duração do ciclo, consumo inicial, potência e minutos de uso).
// Cobertura de pares medida: cada par de valores de dois parâmetros
// aparece ao menos uma vez nos casos executados.
describe("pares de parâmetros do simulador (A196)", () => {
  it("cobre todos os pares e mantém os invariantes do ciclo", () => {
    const ciclos = [28, 30, 31];
    const iniciais = [0, 49, 79];
    const potencias = [100, 1500, 5500];
    const minutos = [10, 60, 240];
    const tamanhos = [ciclos.length, iniciais.length, potencias.length, minutos.length];
    const paresVistos = new Set<string>();
    let casos = 0;
    for (const ciclo of ciclos)
      for (const inicial of iniciais)
        for (const watts of potencias)
          for (const min of minutos) {
            const valores = [ciclo, inicial, watts, min];
            for (let i = 0; i < 4; i++)
              for (let j = i + 1; j < 4; j++)
                paresVistos.add(`${i}:${valores[i]}|${j}:${valores[j]}`);
            const motor = new SimulatorEngine(ciclo, inicial, 0);
            const alertas = motor.addUsage(watts, min);
            const foto = motor.snapshot();
            expect(foto.kwh).toBeGreaterThanOrEqual(inicial);
            expect(Number.isFinite(foto.projectionKwh)).toBe(true);
            expect(foto.cycleDays).toBe(ciclo);
            const marcos = alertas.map((a) => a.thresholdKwh);
            expect([...marcos].sort((a, b) => a - b)).toEqual(marcos);
            expect(new Set(marcos).size).toBe(marcos.length);
            casos++;
          }
    let paresEsperados = 0;
    for (let i = 0; i < 4; i++)
      for (let j = i + 1; j < 4; j++)
        paresEsperados += (tamanhos[i] ?? 0) * (tamanhos[j] ?? 0);
    expect(paresVistos.size).toBe(paresEsperados);
    expect(casos).toBe(81);
  });
});
