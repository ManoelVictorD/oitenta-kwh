// oitenta-kwh — leitura de telemetria do ESP32 (MQTT/webhook local).
//
// O firmware publica JSON pequeno na rede de casa. Este módulo lê
// esse payload com desconfiança total: tipo errado, número absurdo
// ou texto gigante viram rejeição, nunca quebra nem dado inventado.
// Nenhum campo carrega dado pessoal — só consumo e estado do ciclo.

import { levelFor, sanitizeKwh, type AlertLevel } from "./cycle.js";

export interface Telemetry {
  kwh: number;
  cycleDay: number;
  cycleDays: number;
  level: AlertLevel;
  /** Potência instantânea estimada, em watts (0 se ausente). */
  wattsNow: number;
}

const MAX_PAYLOAD_BYTES = 4096;

export function parseTelemetry(raw: unknown): Telemetry | null {
  let data: unknown = raw;
  if (typeof raw === "string") {
    if (raw.length === 0 || raw.length > MAX_PAYLOAD_BYTES) return null;
    try {
      data = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) return null;
  const obj = data as Record<string, unknown>;

  if (typeof obj.kwh !== "number" || !Number.isFinite(obj.kwh) || obj.kwh < 0) return null;
  const kwh = sanitizeKwh(obj.kwh);

  const cycleDays = clampInt(obj.cycleDays, 1, 62, 30);
  const cycleDay = clampInt(obj.cycleDay, 0, cycleDays, 0);
  const wattsNow =
    typeof obj.wattsNow === "number" && Number.isFinite(obj.wattsNow)
      ? Math.min(30_000, Math.max(0, obj.wattsNow))
      : 0;

  return { kwh, cycleDay, cycleDays, level: levelFor(kwh), wattsNow };
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

/** Monta o payload que o firmware publica (para teste e documentação). */
export function buildTelemetry(t: Omit<Telemetry, "level">): string {
  return JSON.stringify({
    kwh: Number(sanitizeKwh(t.kwh).toFixed(3)),
    cycleDay: clampInt(t.cycleDay, 0, 62, 0),
    cycleDays: clampInt(t.cycleDays, 1, 62, 30),
    wattsNow: Math.min(30_000, Math.max(0, Math.round(t.wattsNow || 0))),
  });
}
