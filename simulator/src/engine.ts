// oitenta-kwh — motor do simulador sem hardware.
//
// Simula o que o ESP32 faria na parede: integra potência ao longo do
// tempo, acumula o kWh do ciclo e dispara cada alerta (50/65/75/80)
// uma única vez por ciclo. É o mesmo comportamento do firmware,
// para a família testar no navegador antes de montar qualquer coisa.

import {
  crossedThresholds,
  dailyBudget,
  daysUntilLimit,
  levelFor,
  projectClosing,
  sanitizeDays,
  sanitizeKwh,
  type AlertLevel,
} from "./cycle.js";
import { kwhFor } from "./appliances.js";

export interface AlertEvent {
  thresholdKwh: number;
  atKwh: number;
  level: AlertLevel;
  message: string;
}

export interface EngineSnapshot {
  kwh: number;
  elapsedDays: number;
  cycleDays: number;
  level: AlertLevel;
  projectionKwh: number;
  dailyBudgetKwh: number;
  daysUntilLimit: number | null;
  alertsFired: number[];
}

const MESSAGES: Record<number, string> = {
  50: "Você passou de 50 kWh neste ciclo. Restam 30 kWh gratuitos — vale olhar o ritmo.",
  65: "Você passou de 65 kWh. Restam 15 kWh gratuitos: segure chuveiro, ar e aquecedor.",
  75: "Você passou de 75 kWh. Faltam menos de 5 kWh para o teto gratuito acabar.",
  80: "Você passou dos 80 kWh gratuitos. O excedente deste ciclo será cobrado na conta.",
};

export class SimulatorEngine {
  private kwh = 0;
  private elapsedDays = 0;
  private readonly cycleDays: number;
  private fired = new Set<number>();
  private pending: AlertEvent[] = [];

  constructor(cycleDays = 30, startKwh = 0, startDay = 0) {
    this.cycleDays = sanitizeDays(cycleDays, 30);
    this.kwh = sanitizeKwh(startKwh);
    this.elapsedDays = Math.min(this.cycleDays, Math.max(0, Math.floor(startDay) || 0));
    // Marcos já passados na largada não disparam de novo.
    for (const m of [50, 65, 75, 80]) {
      if (this.kwh >= m) this.fired.add(m);
    }
  }

  /** Soma consumo direto em kWh (leitura manual do medidor). */
  addKwh(delta: number): AlertEvent[] {
    if (!Number.isFinite(delta) || delta <= 0) return [];
    const before = this.kwh;
    this.kwh = sanitizeKwh(this.kwh + delta);
    return this.collectAlerts(before);
  }

  /** Integra um aparelho ligado: potência × minutos. */
  addUsage(watts: number, minutes: number): AlertEvent[] {
    if (!Number.isFinite(minutes) || minutes <= 0) return [];
    return this.addKwh(kwhFor(watts, minutes / 60));
  }

  /** Avança o calendário do ciclo (sem consumo novo). */
  advanceDays(days: number): void {
    if (!Number.isFinite(days) || days <= 0) return;
    this.elapsedDays = Math.min(this.cycleDays, this.elapsedDays + Math.floor(days));
  }

  /** Um dia típico: avança 1 dia somando o consumo diário estimado. */
  simulateDay(dailyKwhValue: number): AlertEvent[] {
    const alerts = this.addKwh(dailyKwhValue);
    this.advanceDays(1);
    return alerts;
  }

  /** Vira o ciclo: zera acumulado e alertas (leitura da distribuidora). */
  resetCycle(): void {
    this.kwh = 0;
    this.elapsedDays = 0;
    this.fired.clear();
    this.pending = [];
  }

  drainAlerts(): AlertEvent[] {
    const out = this.pending;
    this.pending = [];
    return out;
  }

  snapshot(): EngineSnapshot {
    return {
      kwh: this.kwh,
      elapsedDays: this.elapsedDays,
      cycleDays: this.cycleDays,
      level: levelFor(this.kwh),
      projectionKwh: projectClosing(this.kwh, this.elapsedDays, this.cycleDays),
      dailyBudgetKwh: dailyBudget(this.kwh, this.elapsedDays, this.cycleDays),
      daysUntilLimit: daysUntilLimit(this.kwh, this.elapsedDays),
      alertsFired: [...this.fired].sort((a, b) => a - b),
    };
  }

  private collectAlerts(before: number): AlertEvent[] {
    const events: AlertEvent[] = [];
    for (const mark of crossedThresholds(before, this.kwh)) {
      if (this.fired.has(mark)) continue;
      this.fired.add(mark);
      const event: AlertEvent = {
        thresholdKwh: mark,
        atKwh: this.kwh,
        level: levelFor(this.kwh),
        message: MESSAGES[mark] ?? `Marco de ${mark} kWh atingido neste ciclo.`,
      };
      events.push(event);
      this.pending.push(event);
    }
    return events;
  }
}
