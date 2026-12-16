// oitenta-kwh — matemática do ciclo de faturamento da Tarifa Social.
//
// A Lei 15.235/2025 consolidou 100% de gratuidade nos primeiros
// 80 kWh/mês para famílias do CadÚnico (renda per capita até meio
// salário mínimo) e beneficiários do BPC. Passou de 80 kWh no ciclo,
// o excedente é cobrado — e a família só descobre na conta. Este
// módulo é a lógica pura que guarda o teto: nível de alerta,
// projeção de fechamento e orçamento diário restante.
//
// Tudo aqui é função pura, sem relógio nem rede: o mesmo código roda
// no simulador, no painel web e (espelhado) no firmware ESP32.

/** Teto gratuito mensal da Tarifa Social, em kWh (Lei 15.235/2025). */
export const FREE_LIMIT_KWH = 80;

/** Marcos de alerta antes do teto, em kWh acumulados no ciclo. */
export const ALERT_THRESHOLDS_KWH = [50, 65, 75] as const;

export type AlertLevel = "tranquilo" | "atencao" | "cuidado" | "perigo" | "estourou";

/** Entrada saneada: número finito, nunca negativo, com teto físico. */
export function sanitizeKwh(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  // Uma casa não consome 100 mil kWh num ciclo; acima disso é dado ruim.
  return Math.min(value, 100_000);
}

export function sanitizeDays(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(62, Math.max(1, Math.floor(value)));
}

/** Nível de alerta para o consumo acumulado no ciclo. */
export function levelFor(kwh: number): AlertLevel {
  const v = sanitizeKwh(kwh);
  if (v >= FREE_LIMIT_KWH) return "estourou";
  if (v >= 75) return "perigo";
  if (v >= 65) return "cuidado";
  if (v >= 50) return "atencao";
  return "tranquilo";
}

export function levelLabel(level: AlertLevel): string {
  switch (level) {
    case "tranquilo": return "Dentro do gratuito, com folga";
    case "atencao": return "Passou de 50 kWh — hora de olhar o ritmo";
    case "cuidado": return "Passou de 65 kWh — segure os vilões";
    case "perigo": return "Passou de 75 kWh — faltam menos de 5 kWh";
    case "estourou": return "Passou dos 80 kWh — o excedente será cobrado";
  }
}

/** Quanto ainda cabe no gratuito (nunca negativo). */
export function remainingKwh(kwh: number): number {
  return Math.max(0, FREE_LIMIT_KWH - sanitizeKwh(kwh));
}

/** Excedente já acima do teto (0 quando dentro). */
export function excessKwh(kwh: number): number {
  return Math.max(0, sanitizeKwh(kwh) - FREE_LIMIT_KWH);
}

/** Percentual do teto já consumido (0–100+, sem teto artificial). */
export function percentOfLimit(kwh: number): number {
  return (sanitizeKwh(kwh) / FREE_LIMIT_KWH) * 100;
}

/**
 * Projeção de fechamento: mantido o ritmo médio diário até aqui,
 * com quanto o ciclo fecha. Dia 0 (leitura acabou de virar) devolve
 * o próprio acumulado — não há ritmo para extrapolar.
 */
export function projectClosing(kwh: number, elapsedDays: number, cycleDays: number): number {
  const v = sanitizeKwh(kwh);
  const cycle = sanitizeDays(cycleDays, 30);
  const elapsed = Math.min(cycle, Math.max(0, Math.floor(elapsedDays) || 0));
  if (elapsed === 0) return v;
  return (v / elapsed) * cycle;
}

/** Ritmo médio diário até aqui, em kWh/dia. */
export function dailyRate(kwh: number, elapsedDays: number): number {
  const elapsed = Math.max(0, Math.floor(elapsedDays) || 0);
  if (elapsed === 0) return 0;
  return sanitizeKwh(kwh) / elapsed;
}

/**
 * Orçamento diário para fechar dentro do teto: o que resta dividido
 * pelos dias que faltam. Sem dias restantes, devolve o que resta.
 */
export function dailyBudget(kwh: number, elapsedDays: number, cycleDays: number): number {
  const cycle = sanitizeDays(cycleDays, 30);
  const elapsed = Math.min(cycle, Math.max(0, Math.floor(elapsedDays) || 0));
  const left = cycle - elapsed;
  if (left <= 0) return remainingKwh(kwh);
  return remainingKwh(kwh) / left;
}

/**
 * Em quantos dias o teto é atingido mantido o ritmo atual.
 * null quando o ritmo é zero ou o teto já estourou.
 */
export function daysUntilLimit(kwh: number, elapsedDays: number): number | null {
  const v = sanitizeKwh(kwh);
  if (v >= FREE_LIMIT_KWH) return null;
  const rate = dailyRate(v, elapsedDays);
  if (rate <= 0) return null;
  return (FREE_LIMIT_KWH - v) / rate;
}

/** Próximo marco de alerta ainda não atingido (null se todos passaram). */
export function nextThreshold(kwh: number): number | null {
  const v = sanitizeKwh(kwh);
  for (const t of ALERT_THRESHOLDS_KWH) {
    if (v < t) return t;
  }
  return v < FREE_LIMIT_KWH ? FREE_LIMIT_KWH : null;
}

/** Marcos cruzados entre duas leituras (para disparar alerta uma vez). */
export function crossedThresholds(beforeKwh: number, afterKwh: number): number[] {
  const before = sanitizeKwh(beforeKwh);
  const after = sanitizeKwh(afterKwh);
  if (after <= before) return [];
  const marks: number[] = [...ALERT_THRESHOLDS_KWH, FREE_LIMIT_KWH];
  return marks.filter((m) => before < m && after >= m);
}

/** Formata kWh em pt-BR com uma casa decimal: "62,4 kWh". */
export function formatKwh(kwh: number): string {
  const v = sanitizeKwh(kwh);
  return `${v.toFixed(1).replace(".", ",")} kWh`;
}
