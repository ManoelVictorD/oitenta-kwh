// oitenta-kwh — catálogo de eletrodomésticos e orientação do que desligar.
//
// Potências típicas de placa (valores de referência de mercado
// brasileiro, dezembro/2026). O consumo real varia com o aparelho,
// a tensão e o uso — por isso o painel deixa ajustar horas por dia
// e trata tudo como estimativa indicativa, nunca medição oficial.

export interface Appliance {
  id: string;
  name: string;
  watts: number;
  /** Horas típicas de uso por dia numa casa econômica. */
  typicalHoursPerDay: number;
  /** Dica curta e honesta de economia, em linguagem simples. */
  tip: string;
}

export const APPLIANCES: readonly Appliance[] = [
  { id: "chuveiro", name: "Chuveiro elétrico", watts: 5500, typicalHoursPerDay: 0.5, tip: "Banho de 5 minutos no morno gasta metade do banho longo no quente." },
  { id: "ar-condicionado", name: "Ar-condicionado 9.000 BTU", watts: 1000, typicalHoursPerDay: 4, tip: "Cada grau a mais no termostato economiza cerca de 8%." },
  { id: "geladeira", name: "Geladeira (ciclo médio)", watts: 150, typicalHoursPerDay: 24, tip: "Borracha da porta vedando e longe do fogão: ela trabalha menos." },
  { id: "maquina-lavar", name: "Máquina de lavar roupa", watts: 500, typicalHoursPerDay: 0.5, tip: "Junte a roupa e lave a carga cheia, fora do horário de pico." },
  { id: "ferro", name: "Ferro de passar", watts: 1000, typicalHoursPerDay: 0.3, tip: "Passe tudo de uma vez: religar o ferro frio é o que mais gasta." },
  { id: "micro-ondas", name: "Micro-ondas", watts: 1200, typicalHoursPerDay: 0.3, tip: "Para esquentar pouco, ele ganha do forno elétrico com folga." },
  { id: "tv", name: "TV LED 43\"", watts: 90, typicalHoursPerDay: 5, tip: "Desligue na tomada: o standby some do ciclo sem ninguém notar." },
  { id: "ventilador", name: "Ventilador", watts: 60, typicalHoursPerDay: 8, tip: "Gasta 15 vezes menos que o ar-condicionado para refrescar o quarto." },
  { id: "lampada-led", name: "Lâmpada LED (cada)", watts: 9, typicalHoursPerDay: 6, tip: "Trocar a incandescente antiga por LED corta 85% desse item." },
  { id: "computador", name: "Computador / notebook", watts: 65, typicalHoursPerDay: 6, tip: "Notebook na tomada o dia todo gasta menos que desktop ligado." },
  { id: "freezer", name: "Freezer horizontal", watts: 200, typicalHoursPerDay: 24, tip: "Cheio e bem fechado, ele cicla menos; gelo acumulado força o motor." },
  { id: "aquecedor", name: "Aquecedor elétrico", watts: 1500, typicalHoursPerDay: 2, tip: "É o vilão do inverno: cobertor e vedação de fresta saem de graça." },
] as const;

export function applianceById(id: string): Appliance | null {
  return APPLIANCES.find((a) => a.id === id) ?? null;
}

/** kWh de um uso: potência (W) × horas ÷ 1000, com entrada saneada. */
export function kwhFor(watts: number, hours: number): number {
  if (!Number.isFinite(watts) || !Number.isFinite(hours)) return 0;
  const w = Math.min(20_000, Math.max(0, watts));
  const h = Math.min(24 * 62, Math.max(0, hours));
  return (w * h) / 1000;
}

export interface UsageItem {
  applianceId: string;
  hoursPerDay: number;
}

/** Consumo diário estimado de um conjunto de usos, em kWh/dia. */
export function dailyKwh(items: readonly UsageItem[]): number {
  let total = 0;
  for (const item of items) {
    const a = applianceById(item.applianceId);
    if (!a) continue;
    const hours = Number.isFinite(item.hoursPerDay)
      ? Math.min(24, Math.max(0, item.hoursPerDay))
      : 0;
    total += kwhFor(a.watts, hours);
  }
  return total;
}

export interface Guidance {
  appliance: Appliance;
  kwhPerDay: number;
  kwhPerCycle: number;
  /** Quanto economiza no ciclo cortando metade do uso. */
  savingIfHalvedKwh: number;
}

/**
 * Orientação do que desligar primeiro: ordena os usos do maior
 * consumo do ciclo para o menor, com a economia de cortar metade.
 * É a resposta prática para o alerta de 65/75 kWh.
 */
export function guidance(items: readonly UsageItem[], cycleDays = 30): Guidance[] {
  const days = Number.isFinite(cycleDays) ? Math.min(62, Math.max(1, Math.floor(cycleDays))) : 30;
  const rows: Guidance[] = [];
  for (const item of items) {
    const a = applianceById(item.applianceId);
    if (!a) continue;
    const hours = Number.isFinite(item.hoursPerDay)
      ? Math.min(24, Math.max(0, item.hoursPerDay))
      : 0;
    const perDay = kwhFor(a.watts, hours);
    if (perDay <= 0) continue;
    rows.push({
      appliance: a,
      kwhPerDay: perDay,
      kwhPerCycle: perDay * days,
      savingIfHalvedKwh: (perDay * days) / 2,
    });
  }
  return rows.sort((x, y) => y.kwhPerCycle - x.kwhPerCycle);
}
