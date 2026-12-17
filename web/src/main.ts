// oitenta-kwh — painel web + simulador sem hardware.
//
// A Tarifa Social dá os primeiros 80 kWh do ciclo de graça
// (Lei 15.235/2025). Aqui a família vê o consumo do ciclo, a
// projeção de fechamento e os alertas de 50/65/75 kWh antes de
// estourar — com o mesmo motor que roda no firmware ESP32
// (simulator/src). Sem hardware: ligue aparelhos, simule dias e
// veja o teto se aproximar.
//
// Frame-buster (A7/A39): o GitHub Pages não permite header
// Content-Security-Policy com frame-ancestors; sem essa diretiva na
// meta (ela geraria mensagem no console) e com esta trava, o site
// nunca roda dentro de um iframe de terceiros.
if (window.top !== null && window.top !== window.self) {
  window.top.location.href = window.self.location.href;
}

import {
  APPLIANCES,
  CycleHistory,
  FREE_LIMIT_KWH,
  SimulatorEngine,
  dailyKwh,
  formatKwh,
  guidance,
  levelLabel,
  nextThreshold,
  percentOfLimit,
  remainingKwh,
  type UsageItem,
} from "../../simulator/src/index.js";

const app = document.getElementById("app");
if (!app) throw new Error("elemento #app ausente");

let engine = new SimulatorEngine(30, 41.6, 16);
const usage = new Map<string, number>([
  ["geladeira", 24],
  ["chuveiro", 0.5],
  ["tv", 5],
  ["ventilador", 8],
  ["lampada-led", 6],
  ["maquina-lavar", 0.5],
]);
const history = new CycleHistory();
history.add({ label: "2026-09", kwh: 74.2, cycleDays: 30 });
history.add({ label: "2026-10", kwh: 88.7, cycleDays: 31 });
history.add({ label: "2026-11", kwh: 69.4, cycleDays: 30 });
let alerts: string[] = [];

function esc(text: string): string {
  return text.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c,
  );
}

function usageItems(): UsageItem[] {
  return [...usage.entries()].map(([applianceId, hoursPerDay]) => ({ applianceId, hoursPerDay }));
}

function gaugeSvg(kwh: number): string {
  // viewBox largo (640) para a barra não virar pílula gigante no desktop
  // e os rótulos 50/65/75/80 caberem inteiros (16/12/2026).
  const pct = Math.min(100, percentOfLimit(kwh));
  const marks = [50, 65, 75, 80]
    .map((m) => {
      const x = (m / FREE_LIMIT_KWH) * 640;
      const anchor = m === 80 ? "end" : "middle";
      const tx = m === 80 ? 638 : x;
      return `<line x1="${x}" y1="22" x2="${x}" y2="66" class="mark"/><text x="${tx}" y="86" text-anchor="${anchor}" class="mark-text">${m}</text>`;
    })
    .join("");
  return `<svg viewBox="0 0 640 96" class="gauge" role="img" aria-label="Consumo do ciclo: ${esc(formatKwh(kwh))} de 80 kWh gratuitos">
    <rect x="0" y="28" width="640" height="34" rx="17" class="gauge-track"/>
    <rect x="0" y="28" width="${((pct / 100) * 640).toFixed(1)}" height="34" rx="17" class="gauge-fill lvl-${engine.snapshot().level}"/>
    ${marks}</svg>`;
}

function historySvg(): string {
  const rows = history.list();
  const max = Math.max(FREE_LIMIT_KWH, ...rows.map((r) => r.kwh)) * 1.15;
  const bars = rows
    .map((r, i) => {
      const h = (r.kwh / max) * 90;
      const x = 14 + i * 34;
      const cls = r.kwh <= FREE_LIMIT_KWH ? "bar-ok" : "bar-over";
      return `<rect x="${x}" y="${100 - h}" width="22" height="${h}" rx="4" class="${cls}"/>
        <text x="${x + 11}" y="${94 - h}" text-anchor="middle" class="mark-text">${r.kwh.toFixed(0)}</text>
        <text x="${x + 11}" y="114" text-anchor="middle" class="mark-text">${esc(r.label.slice(2))}</text>`;
    })
    .join("");
  const limitY = 100 - (FREE_LIMIT_KWH / max) * 90;
  return `<svg viewBox="0 0 130 120" class="history-chart" role="img" aria-label="Histórico de ciclos em kWh">
    <line x1="6" y1="${limitY}" x2="124" y2="${limitY}" class="limit-line"/>
    <text x="124" y="${limitY - 3}" text-anchor="end" class="mark-text">80 grátis</text>${bars}</svg>`;
}

function render(): void {
  const s = engine.snapshot();
  const items = usageItems();
  const perDay = dailyKwh(items);
  const guide = guidance(items, s.cycleDays).slice(0, 5);
  const next = nextThreshold(s.kwh);
  const projectionClass = s.projectionKwh <= FREE_LIMIT_KWH ? "ok" : "bad";

  app!.innerHTML = `
  <header class="hero">
    <p class="kicker">Tarifa Social · Lei 15.235/2025</p>
    <h1>Oitenta kWh</h1>
    <p class="sub">Os primeiros <strong>80 kWh do ciclo são gratuitos</strong> para quem tem
    Tarifa Social. O problema: a família só descobre que estourou quando a conta chega.
    Este painel — e o sensor ESP32 que o acompanha — avisam <strong>antes</strong>:
    em 50, 65 e 75 kWh, com a projeção de fechamento e o que desligar primeiro.</p>
    <p class="warn"><strong>Medição indicativa, não oficial:</strong> quem mede para a conta
    é o medidor da distribuidora. Aqui é um guardião do teto, para você não ser pego de surpresa.</p>
  </header>

  <section class="panel" aria-labelledby="ciclo-titulo">
    <div class="panel-head">
      <h2 id="ciclo-titulo">Seu ciclo agora</h2>
      <span class="badge lvl-badge-${s.level}">${esc(levelLabel(s.level))}</span>
    </div>
    <div class="big-number">${esc(formatKwh(s.kwh))} <span>de 80 kWh gratuitos</span></div>
    ${gaugeSvg(s.kwh)}
    <div class="stats">
      <div><strong>${esc(formatKwh(remainingKwh(s.kwh)))}</strong><span>ainda gratuitos</span></div>
      <div><strong class="${projectionClass}">${esc(formatKwh(s.projectionKwh))}</strong><span>projeção de fechamento</span></div>
      <div><strong>${esc(formatKwh(s.dailyBudgetKwh))}/dia</strong><span>orçamento até o fim do ciclo</span></div>
      <div><strong>${s.elapsedDays} de ${s.cycleDays} dias</strong><span>${next ? `próximo alerta em ${next} kWh` : "todos os alertas já dispararam"}</span></div>
    </div>
    <div class="actions">
      <button class="primary" id="sim-day" type="button">Simular 1 dia com meus aparelhos (${esc(formatKwh(perDay))}/dia)</button>
      <button class="ghost" id="sim-week" type="button">Simular 7 dias</button>
      <button class="ghost" id="reset" type="button">Virar o ciclo (leitura nova)</button>
    </div>
    <label class="field">Ajustar leitura manual do medidor (kWh no ciclo)
      <span class="inline">
        <input id="manual-kwh" type="number" min="0" max="300" step="0.1" value="${s.kwh.toFixed(1)}" inputmode="decimal">
        <button class="ghost" id="manual-apply" type="button">Aplicar</button>
      </span>
    </label>
    <p class="alert" role="alert" data-estado="erro" id="manual-erro" hidden></p>
    <div class="alerts" aria-live="polite">
      ${alerts.length ? alerts.map((a) => `<p class="alert">${esc(a)}</p>`).join("") : `<p class="hint">Os alertas de 50, 65 e 75 kWh aparecem aqui — no aparelho real, também no LED, no buzzer e no celular.</p>`}
    </div>
  </section>

  <section class="panel" aria-labelledby="aparelhos-titulo">
    <h2 id="aparelhos-titulo">O que está ligado na sua casa</h2>
    <p class="hint">Ajuste as horas por dia. O consumo diário e a orientação mudam na hora.</p>
    <div class="appliances">
      ${APPLIANCES.map((a) => {
        const hours = usage.get(a.id) ?? 0;
        return `<label class="appliance">
          <span class="appliance-name">${esc(a.name)} <small>${a.watts} W</small></span>
          <span class="inline">
            <input type="number" min="0" max="24" step="0.25" value="${hours}" data-appliance="${a.id}" inputmode="decimal" aria-label="Horas por dia: ${esc(a.name)}">
            <small>h/dia</small>
          </span>
        </label>`;
      }).join("")}
    </div>
  </section>

  <section class="panel" aria-labelledby="guia-titulo">
    <h2 id="guia-titulo">Se apertar, desligue nesta ordem</h2>
    ${guide.length ? `<ol class="guide">${guide.map((g) => `
      <li><strong>${esc(g.appliance.name)}</strong> — ${esc(formatKwh(g.kwhPerCycle))} por ciclo.
      Cortar metade do uso economiza ${esc(formatKwh(g.savingIfHalvedKwh))}.
      <span class="hint">${esc(g.appliance.tip)}</span></li>`).join("")}</ol>`
    : `<p class="hint" data-estado="vazio">Nenhum aparelho em uso no simulador. Informe as horas por dia de um aparelho acima para ver a orientação.</p>`}
  </section>

  <section class="panel two-col" aria-labelledby="hist-titulo">
    <div>
      <h2 id="hist-titulo">Histórico de ciclos</h2>
      ${historySvg()}
      <p class="hint">${history.cyclesWithinLimit()} de ${history.size} ciclos dentro do gratuito ·
      média de ${esc(formatKwh(history.averageKwh()))} · sequência atual: ${history.currentStreak()} ciclo(s).</p>
    </div>
    <div>
      <h2>Regularização até 30/04/2027</h2>
      <p>Quem tem Tarifa Social com <strong>titularidade ou endereço divergente</strong> do
      CadÚnico/BPC precisa regularizar junto à distribuidora <strong>até 30 de abril de 2027</strong>
      para não perder o benefício (Lei 15.235/2025). Confira se a conta está no nome de quem
      recebe o benefício e no endereço cadastrado — o CRAS ajuda sem custo.</p>
      <h2>Como funciona o aparelho</h2>
      <ol class="steps">
        <li><strong>ESP32 + sensor de corrente</strong> (SCT-013, abraçadeira no fio, sem cortar nada) ou leitura do pulso do medidor.</li>
        <li><strong>LED verde/amarelo/vermelho e buzzer</strong> avisam em 50, 65 e 75 kWh; botão zera na leitura nova.</li>
        <li><strong>Wi-Fi opcional</strong>: telemetria só na rede de casa (MQTT/webhook local). Sem rede, ele guarda e avisa do mesmo jeito.</li>
      </ol>
      <p class="hint">Lista de materiais, fiação e segurança elétrica no
      <a href="https://github.com/ManoelVictorD/oitenta-kwh">repositório</a>.</p>
    </div>
  </section>

  <footer>
    <p>Fontes (consultadas em 16/12/2026): Lei 15.235/2025 (gratuidade dos primeiros
    80 kWh/mês da Tarifa Social e prazo de regularização até 30/04/2027); ANEEL —
    bandeira tarifária de dezembro/2026 verde (27/11/2026). Potências de aparelhos são
    valores típicos de placa. Projeto livre (MIT), sem coleta de dados: tudo roda no seu
    navegador ou na sua rede de casa.</p>
  </footer>`;

  wire();
}

function pushAlerts(events: { message: string }[]): void {
  for (const e of events) alerts = [e.message, ...alerts].slice(0, 6);
}

function wire(): void {
  document.getElementById("sim-day")?.addEventListener("click", () => {
    pushAlerts(engine.simulateDay(dailyKwh(usageItems())));
    render();
  });
  document.getElementById("sim-week")?.addEventListener("click", () => {
    for (let i = 0; i < 7; i++) pushAlerts(engine.simulateDay(dailyKwh(usageItems())));
    render();
  });
  document.getElementById("reset")?.addEventListener("click", () => {
    const s = engine.snapshot();
    history.add({ label: `ciclo-${history.size + 1}`, kwh: s.kwh, cycleDays: s.cycleDays });
    engine = new SimulatorEngine(s.cycleDays);
    alerts = [];
    render();
  });
  document.getElementById("manual-apply")?.addEventListener("click", () => {
    const input = document.getElementById("manual-kwh") as HTMLInputElement | null;
    const value = Number(input?.value);
    if (!Number.isFinite(value) || value < 0 || value > 300) {
      const erro = document.getElementById("manual-erro");
      if (erro) {
        erro.textContent = "Erro: informe a leitura do medidor entre 0 e 300 kWh no ciclo.";
        erro.hidden = false;
      }
      input?.focus();
      return;
    }
    const s = engine.snapshot();
    engine = new SimulatorEngine(s.cycleDays, value, s.elapsedDays);
    alerts = [];
    render();
  });
  document.querySelectorAll<HTMLInputElement>("input[data-appliance]").forEach((input) => {
    input.addEventListener("input", () => {
      const id = input.dataset.appliance;
      if (!id) return;
      const hours = Math.min(24, Math.max(0, Number(input.value) || 0));
      usage.set(id, hours);
      render();
    });
  });
}

render();
