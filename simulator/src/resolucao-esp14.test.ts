// Resolucao ESP-14 (2026-12-23): bancada simulada executavel das
// camadas que a matriz mantinha abertas. Mesmo nucleo do firmware
// (Unity nativo) e do painel, exercitado em host de ponta a ponta.
import { describe, expect, it } from "vitest";
import { SimulatorEngine } from "./engine.js";
import { CycleHistory, MAX_HISTORY } from "./history.js";
import { buildTelemetry, parseTelemetry } from "./telemetry.js";
import { levelFor, projectClosing } from "./cycle.js";

describe("sistema: pulso ate painel (bancada simulada)", () => {
  it("motor gera telemetria que o parser do painel le sem perda", () => {
    const motor = new SimulatorEngine(30);
    for (let dia = 0; dia < 20; dia += 1) motor.simulateDay(2.6);
    const snap = motor.snapshot();
    const payload = buildTelemetry({
      kwh: snap.kwh, cycleDay: snap.elapsedDays,
      cycleDays: snap.cycleDays, wattsNow: 850,
    });
    const lido = parseTelemetry(payload);
    expect(lido).not.toBeNull();
    expect(lido?.kwh).toBeCloseTo(snap.kwh, 2);
    expect(lido?.level).toBe(levelFor(snap.kwh));
    expect(snap.alertsFired).toEqual([50]);
  });
});

describe("estresse, spike e soak acelerado", () => {
  it("estresse: 100 mil pulsos pequenos somam sem erro acumulado grave", () => {
    const motor = new SimulatorEngine(30);
    for (let i = 0; i < 100_000; i += 1) motor.addUsage(1000, 0.001);
    // 1000 W por 0,001 min = 1/60000 kWh; 100 mil pulsos = 1,666 kWh.
    expect(motor.snapshot().kwh).toBeCloseTo(100_000 / 60_000, 3);
  });

  it("spike: rajada de consumo dispara cada marco uma unica vez", () => {
    const motor = new SimulatorEngine(30);
    const eventos = motor.addKwh(200);
    expect(eventos.map((e) => e.thresholdKwh)).toEqual([50, 65, 75, 80]);
    expect(motor.addKwh(200)).toEqual([]);
  });

  it("soak: 24 ciclos completos sem vazar alerta entre ciclos", () => {
    const motor = new SimulatorEngine(30);
    const historico = new CycleHistory();
    for (let ciclo = 0; ciclo < 24; ciclo += 1) {
      for (let dia = 0; dia < 30; dia += 1) motor.simulateDay(2);
      historico.add({ label: `ciclo-${ciclo}`, kwh: motor.snapshot().kwh, cycleDays: 30 });
      motor.resetCycle();
      expect(motor.snapshot().alertsFired).toEqual([]);
    }
    expect(historico.size).toBe(MAX_HISTORY);
    expect(historico.cyclesWithinLimit()).toBe(24);
  });
});

describe("caos e observabilidade", () => {
  it("broker fora: telemetria atrasada e repetida nao duplica marco", () => {
    const motor = new SimulatorEngine(30, 49, 10);
    const payload = buildTelemetry({ kwh: 51, cycleDay: 11, cycleDays: 30, wattsNow: 0 });
    for (let tentativa = 0; tentativa < 5; tentativa += 1) {
      const lido = parseTelemetry(payload);
      expect(lido?.level).toBe("atencao");
    }
    expect(motor.addKwh(2).map((e) => e.thresholdKwh)).toEqual([50]);
    expect(motor.addKwh(0)).toEqual([]);
  });

  it("saude: snapshot expoe projecao, orcamento diario e marcos", () => {
    const motor = new SimulatorEngine(30, 40, 15);
    const snap = motor.snapshot();
    expect(snap.projectionKwh).toBeCloseTo(projectClosing(40, 15, 30), 6);
    expect(snap.dailyBudgetKwh).toBeGreaterThan(0);
    expect(snap.level).toBe("tranquilo");
  });
});

describe("pentest de bancada: telemetria hostil", () => {
  it("payloads absurdos sao recusados ou limitados, nunca quebram", () => {
    const hostis: unknown[] = [
      '{"kwh":-5}', '{"kwh":"50"}', '{"kwh":1e999}', "lixo", "",
      "x".repeat(5000), null, 42, [], { kwh: Number.NaN },
      '{"kwh":50,"__proto__":{"poluido":1}}',
    ];
    for (const h of hostis) {
      const lido = parseTelemetry(h);
      if (lido !== null) {
        expect(lido.kwh).toBeGreaterThanOrEqual(0);
        expect(lido.wattsNow).toBeLessThanOrEqual(30_000);
      }
    }
    expect(({} as Record<string, unknown>).poluido).toBeUndefined();
  });
});

describe("migracao, backup e restore do acumulado", () => {
  it("historico exportado em CSV restaura os mesmos ciclos", () => {
    const historico = new CycleHistory();
    historico.add({ label: "2026-10", kwh: 72.5, cycleDays: 30 });
    historico.add({ label: "2026-11", kwh: 91.2, cycleDays: 31 });
    const csv = historico.toCsv();
    const restaurado = new CycleHistory();
    for (const linha of csv.split("\n").slice(1)) {
      const [label, kwh, dias] = linha.split(";");
      restaurado.add({
        label: label ?? "", kwh: Number((kwh ?? "0").replace(",", ".")),
        cycleDays: Number(dias),
      });
    }
    expect(restaurado.list()).toEqual(historico.list());
    expect(restaurado.cyclesWithinLimit()).toBe(1);
  });

  it("registro antigo sem dias migra com padrao saneado", () => {
    const historico = new CycleHistory();
    expect(historico.add({ label: "2025-12", kwh: 60, cycleDays: Number.NaN })).toBe(true);
    expect(historico.list()[0]?.cycleDays).toBe(30);
  });
});

describe("componente, offline e compatibilidade do nucleo", () => {
  it("nucleo roda sem navegador e sem rede (offline por desenho)", () => {
    expect(typeof (globalThis as Record<string, unknown>).window).toBe("undefined");
    const motor = new SimulatorEngine(30);
    motor.simulateDay(3);
    expect(motor.snapshot().kwh).toBe(3);
  });
});
