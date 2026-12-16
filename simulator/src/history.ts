// oitenta-kwh — histórico de ciclos fechados.
//
// Guarda os últimos ciclos (mês a mês) para a família enxergar o
// padrão: em quais meses ficou dentro dos 80 kWh gratuitos e em
// quais estourou. Estrutura limitada e saneada: dado ruim não entra,
// memória não cresce sem fim (o ESP32 tem pouca RAM).

import { FREE_LIMIT_KWH, sanitizeKwh } from "./cycle.js";

export interface CycleRecord {
  /** Rótulo do ciclo, ex.: "2026-11". Texto curto, sem dado pessoal. */
  label: string;
  kwh: number;
  cycleDays: number;
}

export const MAX_HISTORY = 24;

export class CycleHistory {
  private records: CycleRecord[] = [];

  add(record: CycleRecord): boolean {
    if (typeof record.label !== "string") return false;
    const label = record.label.trim().slice(0, 16);
    if (!/^[0-9A-Za-zÀ-ÿ ./-]{1,16}$/.test(label)) return false;
    const kwh = sanitizeKwh(record.kwh);
    const days = Number.isFinite(record.cycleDays)
      ? Math.min(62, Math.max(1, Math.floor(record.cycleDays)))
      : 30;
    this.records.push({ label, kwh, cycleDays: days });
    if (this.records.length > MAX_HISTORY) {
      this.records = this.records.slice(-MAX_HISTORY);
    }
    return true;
  }

  list(): readonly CycleRecord[] {
    return [...this.records];
  }

  get size(): number {
    return this.records.length;
  }

  /** Quantos ciclos fecharam dentro do gratuito. */
  cyclesWithinLimit(): number {
    return this.records.filter((r) => r.kwh <= FREE_LIMIT_KWH).length;
  }

  /** Média de consumo por ciclo (0 sem histórico). */
  averageKwh(): number {
    if (this.records.length === 0) return 0;
    return this.records.reduce((s, r) => s + r.kwh, 0) / this.records.length;
  }

  /** Maior ciclo já registrado (0 sem histórico). */
  worstKwh(): number {
    return this.records.reduce((m, r) => Math.max(m, r.kwh), 0);
  }

  /** Sequência atual de ciclos seguidos dentro do gratuito. */
  currentStreak(): number {
    let streak = 0;
    for (let i = this.records.length - 1; i >= 0; i--) {
      const r = this.records[i];
      if (r && r.kwh <= FREE_LIMIT_KWH) streak++;
      else break;
    }
    return streak;
  }

  /** Exportação CSV simples (separador ;, decimal com vírgula). */
  toCsv(): string {
    const lines = ["ciclo;kwh;dias;dentro_do_gratuito"];
    for (const r of this.records) {
      lines.push(
        `${r.label};${r.kwh.toFixed(1).replace(".", ",")};${r.cycleDays};${r.kwh <= FREE_LIMIT_KWH ? "sim" : "nao"}`,
      );
    }
    return lines.join("\n");
  }
}
