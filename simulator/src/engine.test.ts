import { describe, expect, it } from "vitest";
import { SimulatorEngine } from "./engine.js";
import { APPLIANCES, dailyKwh, guidance, kwhFor } from "./appliances.js";
import { CycleHistory } from "./history.js";
import { buildTelemetry, parseTelemetry } from "./telemetry.js";

describe("motor do simulador", () => {
  it("acumula kWh e dispara o alerta de 50 uma vez", () => {
    const e = new SimulatorEngine(30);
    expect(e.addKwh(49)).toEqual([]);
    const alerts = e.addKwh(2);
    expect(alerts).toHaveLength(1);
    expect(alerts[0]?.thresholdKwh).toBe(50);
    expect(e.addKwh(5)).toEqual([]);
  });
  it("salto grande dispara 65, 75 e 80 em ordem", () => {
    const e = new SimulatorEngine(30, 60, 20);
    const alerts = e.addKwh(25);
    expect(alerts.map((a) => a.thresholdKwh)).toEqual([65, 75, 80]);
  });
  it("marco já passado na largada não redispara", () => {
    const e = new SimulatorEngine(30, 70, 20);
    expect(e.addKwh(1)).toEqual([]);
    expect(e.snapshot().alertsFired).toEqual([50, 65]);
  });
  it("chuveiro de 10 minutos gasta ~0,92 kWh", () => {
    const e = new SimulatorEngine(30);
    e.addUsage(5500, 10);
    expect(e.snapshot().kwh).toBeCloseTo(0.9167, 3);
  });
  it("entrada inválida não muda nada", () => {
    const e = new SimulatorEngine(30, 10, 5);
    e.addKwh(Number.NaN);
    e.addKwh(-3);
    e.addUsage(-100, 60);
    expect(e.snapshot().kwh).toBe(10);
  });
  it("simular dias projeta o fechamento", () => {
    const e = new SimulatorEngine(30);
    for (let i = 0; i < 10; i++) e.simulateDay(3);
    const s = e.snapshot();
    expect(s.kwh).toBe(30);
    expect(s.elapsedDays).toBe(10);
    expect(s.projectionKwh).toBe(90);
    expect(s.level).toBe("tranquilo");
  });
  it("virar o ciclo zera acumulado e alertas", () => {
    const e = new SimulatorEngine(30, 82, 29);
    e.resetCycle();
    const s = e.snapshot();
    expect(s.kwh).toBe(0);
    expect(s.alertsFired).toEqual([]);
    expect(e.addKwh(51)[0]?.thresholdKwh).toBe(50);
  });
  it("drenar alertas esvazia a fila", () => {
    const e = new SimulatorEngine(30);
    e.addKwh(66);
    expect(e.drainAlerts()).toHaveLength(2);
    expect(e.drainAlerts()).toEqual([]);
  });
});

describe("eletrodomésticos e orientação", () => {
  it("kwhFor básico", () => expect(kwhFor(1000, 2)).toBe(2));
  it("kwhFor saneia absurdo", () => expect(kwhFor(Number.POSITIVE_INFINITY, 2)).toBe(0));
  it("catálogo tem chuveiro como maior potência", () => {
    const max = Math.max(...APPLIANCES.map((a) => a.watts));
    expect(APPLIANCES.find((a) => a.watts === max)?.id).toBe("chuveiro");
  });
  it("consumo diário soma os usos conhecidos e ignora desconhecidos", () => {
    const v = dailyKwh([
      { applianceId: "ventilador", hoursPerDay: 10 },
      { applianceId: "nao-existe", hoursPerDay: 24 },
    ]);
    expect(v).toBeCloseTo(0.6, 5);
  });
  it("orientação ordena do maior vilão para o menor", () => {
    const g = guidance([
      { applianceId: "tv", hoursPerDay: 5 },
      { applianceId: "chuveiro", hoursPerDay: 1 },
      { applianceId: "geladeira", hoursPerDay: 24 },
    ]);
    expect(g[0]?.appliance.id).toBe("chuveiro");
    expect(g[0]?.kwhPerCycle).toBeCloseTo(165, 5);
    expect(g[0]?.savingIfHalvedKwh).toBeCloseTo(82.5, 5);
  });
  it("uso zero sai da orientação", () => {
    expect(guidance([{ applianceId: "tv", hoursPerDay: 0 }])).toEqual([]);
  });
});

describe("histórico de ciclos", () => {
  it("conta ciclos dentro do gratuito e a sequência", () => {
    const h = new CycleHistory();
    h.add({ label: "2026-09", kwh: 74, cycleDays: 30 });
    h.add({ label: "2026-10", kwh: 91, cycleDays: 31 });
    h.add({ label: "2026-11", kwh: 68, cycleDays: 30 });
    h.add({ label: "2026-12", kwh: 71, cycleDays: 30 });
    expect(h.cyclesWithinLimit()).toBe(3);
    expect(h.currentStreak()).toBe(2);
    expect(h.worstKwh()).toBe(91);
    expect(h.averageKwh()).toBeCloseTo(76, 5);
  });
  it("rótulo hostil é recusado", () => {
    const h = new CycleHistory();
    expect(h.add({ label: "<script>alert(1)</script>", kwh: 10, cycleDays: 30 })).toBe(false);
    expect(h.size).toBe(0);
  });
  it("histórico tem teto de tamanho", () => {
    const h = new CycleHistory();
    for (let i = 0; i < 40; i++) h.add({ label: `c${i}`, kwh: 50, cycleDays: 30 });
    expect(h.size).toBe(24);
  });
  it("CSV sai com decimal em vírgula", () => {
    const h = new CycleHistory();
    h.add({ label: "2026-11", kwh: 68.5, cycleDays: 30 });
    expect(h.toCsv()).toContain("2026-11;68,5;30;sim");
  });
});

describe("telemetria do ESP32", () => {
  it("lê payload válido e deriva o nível", () => {
    const t = parseTelemetry('{"kwh":66.2,"cycleDay":21,"cycleDays":30,"wattsNow":840}');
    expect(t?.level).toBe("cuidado");
    expect(t?.wattsNow).toBe(840);
  });
  it("JSON quebrado é recusado", () => expect(parseTelemetry("{oops")).toBeNull());
  it("kwh negativo é recusado", () => expect(parseTelemetry({ kwh: -1 })).toBeNull());
  it("payload gigante é recusado", () => expect(parseTelemetry("x".repeat(5000))).toBeNull());
  it("array não é telemetria", () => expect(parseTelemetry([1, 2])).toBeNull());
  it("ida e volta build/parse", () => {
    const raw = buildTelemetry({ kwh: 51.2345, cycleDay: 18, cycleDays: 30, wattsNow: 320 });
    const t = parseTelemetry(raw);
    expect(t?.kwh).toBeCloseTo(51.23, 2);
    expect(t?.level).toBe("atencao");
  });
});
