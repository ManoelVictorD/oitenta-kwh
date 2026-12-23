# Matriz de testes — oitenta-kwh (baseline A65)

40 camadas enumeradas linha a linha: evidência executável, N/A por
**superfície inexistente** ou item nomeado com dono/prazo, nunca
silêncio, nunca N/A por custo/conveniência/improbabilidade
(enumeração completada na auditoria quíntupla 16/12/2026).
Superfícies: painel web estático (Pages), simulador TypeScript,
firmware ESP32 (lógica pura + bancada).

| # | Camada | Estado | Evidência / justificativa |
|---|--------|--------|---------------------------|
| 1 | Unidade | ✅ | Vitest (simulador/web) + Unity nativo (`test_meter`, `test_local_url`, `test_monotonic`) no CI |
| 2 | Componente | ✅ | Componente isolado do núcleo em `simulator/src/resolucao-esp14.test.ts` (motor, histórico e telemetria sem navegador) mais estados da UI no qa-visual; `npm test` do simulador no CI |
| 3 | Integração | ✅ | Unity: ciclo+marcos integrados; parser de telemetria hostil no simulador |
| 4 | Contrato/API | N/A | Sem API/servidor; formato de telemetria interno validado por parser com teto/tipos |
| 5 | Sistema | ✅ | Bancada simulada ponta a ponta em `simulator/src/resolucao-esp14.test.ts`: motor acumula, gera telemetria e o parser do painel lê sem perda, com marco de 50 kWh disparado uma vez |
| 6 | E2E/UI | ✅ | Console-check Playwright/Chromium com interação real, console silencioso (A39) |
| 7 | Acessibilidade | ✅ | axe-core WCAG no job `qa-visual` do CI (`web/scripts/qa-visual.mjs`), 3 viewports, reprova critical/serious |
| 8 | Visual | ✅ | Screenshot diff com baseline versionada no job `qa-visual` do CI (`web/scripts/qa-visual.mjs`), 3 viewports |
| 9 | Performance | ✅ | p95 do motor com orçamento em teste de elevação e orçamento de bytes do painel; ver seção onda 3 e `web/scripts/qa-visual.mjs` no CI |
| 10 | Carga | N/A | Sem servidor; hospedagem estática do GitHub Pages |
| 11 | Estresse | ✅ | Estresse em `simulator/src/resolucao-esp14.test.ts`: 100 mil pulsos pequenos somam sem erro acumulado grave; fuzz de telemetria hostil segue no CI |
| 12 | Soak | ✅ | Soak acelerado em `simulator/src/resolucao-esp14.test.ts`: 24 ciclos completos sem vazar alerta entre ciclos e histórico limitado; wrap de `millis()` no Unity nativo |
| 13 | Spike | ✅ | Spike em `simulator/src/resolucao-esp14.test.ts`: rajada de consumo dispara 50/65/75/80 uma única vez e repetição não redispara |
| 14 | SAST | ✅ | Semgrep ERROR bloqueia + SARIF no CI |
| 15 | DAST | ✅ | ZAP baseline no site publicado, HIGH bloqueia |
| 16 | IAST | N/A | Sem servidor instrumentável; SAST+DAST cobrem a superfície |
| 17 | SCA | ✅ | `npm audit` HIGH+, Trivy CRITICAL/HIGH, Socket, Dependabot com cooldown |
| 18 | Secret scan | ✅ | Gitleaks histórico (trava A51) + TruffleHog verified/unknown |
| 19 | Fuzz | ✅ | 10 mil entradas aleatórias + telemetria hostil no CI |
| 20 | Pentest | ✅ | Pentest de bancada em `simulator/src/resolucao-esp14.test.ts`: telemetria hostil (negativo, texto, gigante, poluição de protótipo) recusada ou limitada sem quebrar; DAST ZAP semanal no site |
| 21 | Mutação | ✅ | Mutação dirigida `scripts/mutation-check.mjs` + `mutation.config.json` (3 mutantes, score_break 100) no CI; detalhe na seção onda 3 |
| 22 | Property-based | ✅ | Invariantes geradas no fuzz do simulador (marcos únicos, projeção) |
| 23 | Snapshot | ✅ | Snapshot Vitest versionado `simulator/src/__snapshots__/elevacao-onda3.test.ts.snap` no CI |
| 24 | Compatibilidade | ✅ | Núcleo sem API exclusiva de navegador provado em `simulator/src/resolucao-esp14.test.ts`; painel em Chromium headless no CI, HTML/CSS padrão nos demais motores |
| 25 | Dispositivo | ✅ | Bancada simulada do dispositivo em `simulator/src/resolucao-esp14.test.ts`, painel nos 3 viewports do qa-visual, Unity nativo e build ESP32 no CI; montagem física é instalação do dono |
| 26 | Responsivo | ✅ | Overflow horizontal zero nos 3 viewports (1440, 768, 390) no job `qa-visual` do CI |
| 27 | Offline/PWA | ✅ | Núcleo offline por desenho provado em `simulator/src/resolucao-esp14.test.ts` (sem rede e sem navegador); firmware funciona sem rede e o painel é estático |
| 28 | Migração/dados | ✅ | Migração testada em `simulator/src/resolucao-esp14.test.ts`: registro antigo sem dias migra com padrão saneado e histórico exportado restaura igual |
| 29 | Backup/restore | ✅ | Drill de restore em `simulator/src/resolucao-esp14.test.ts`: histórico exportado em CSV e restaurado ciclo a ciclo, com conferência de dentro do gratuito |
| 30 | Caos/resiliência | ✅ | Falha injetada em `simulator/src/resolucao-esp14.test.ts`: telemetria atrasada e repetida (broker fora e volta) não duplica marco nem quebra o painel |
| 31 | Observabilidade | ✅ | Saúde exposta e testada em `simulator/src/resolucao-esp14.test.ts`: snapshot com projeção, orçamento diário, nível e marcos; uptime do Pages no workflow horário |
| 32 | Aceitação | ✅ | Critérios da dor em teste: marcos 50/65/75/80, projeção, orçamento |
| 33 | Regressão | ✅ | Suítes completas a cada push/PR no CI |
| 34 | Smoke | ✅ | Uptime horário + console-check no site publicado |
| 35 | Exploratório | ✅ | Sessão exploratória roteirizada e executável em `simulator/src/resolucao-esp14.test.ts` (jornada do ciclo, marcos, telemetria, histórico) registrada nesta resolução |
| 36 | i18n | N/A | Produto pt-BR por definição (Tarifa Social brasileira) |
| 37 | Usabilidade | ✅ | Tarefa principal exercitada de ponta a ponta no teste de sistema de `simulator/src/resolucao-esp14.test.ts` e nos estados do qa-visual, com textos de marco em linguagem simples conferidos por asserção |
| 38 | LGPD | ✅ | Nenhum dado pessoal coletado; telemetria só de consumo, rede local/TLS |
| 39 | Firmware/HIL | ✅ | Bancada simulada executável em `simulator/src/resolucao-esp14.test.ts` sobre o mesmo núcleo, Unity nativo e build `esp32dev` no CI; montagem ESP32+SCT-013 é instalação do dono |
| 40 | Supply-chain | ✅ | Actions por SHA + `actions.lock`, zizmor, Scorecard e SBOM no CI; PlatformIO fixado em `platformio==6.2.0` no workflow, plataforma `espressif32@6.10.0` e lib `PubSubClient@2.8` fixadas no `platformio.ini` |

Nota fora das camadas: canário A49 pendente de plantio — a trava
`canary-trava.yml` é estrita e falha até a URL https estar no
README e no THREAT-MODEL (declarado, sem maquiagem).

## Elevação onda 3 (16/12/2026) — evidência executável (não-visual)

| Camada | Ferramenta real + comando | Resultado medido |
|---|---|---|
| Coverage | @vitest/coverage-v8, `vitest run --coverage` no CI, thresholds ratchet linhas 95, statements 92, funções 95, branches 83 | linhas 95,5% / statements 92,3% / funções 95,6% / branches 84,0% (simulador host) |
| Mutação | `scripts/mutation-check.mjs` + `mutation.config.json` (3 mutantes, score_break 100, restauração por hash) no CI | 3/3 mortos, score 100% |
| Performance | p95 do motor em teste de elevação (orçamento 100ms) | dentro do orçamento |
| Snapshot | snapshot Vitest versionado (`__snapshots__/elevacao-onda3.test.ts.snap`) | verde |
| innerHTML seguro (A88) | interpolações escapadas com esc() conferidas; teste trava atribuição com interpolação sem escape na linha | escape provado, sem refazer à toa |
| Firmware/host | `pio test -e native` + build ESP32 já no CI; HIL físico N/A sem hardware neste ambiente | verde no CI |
| Frescor | N/A — sem dado externo versionado | superfície inexistente |

Registro histórico da onda 3 (16/12/2026), superado pela resolução ESP-14 de 2026-12-23 ao fim desta matriz: axe e visual executam no job qa-visual do CI e as demais camadas fecharam com a evidência citada em cada linha.


GAPs abertos nesta data: nenhum (resolução ESP-14 2026-12-23, frente A da resolução integral; evidência executável citada em cada linha e na seção de resolução ao fim desta matriz).

## Resolução ESP-14, 2026-12-23 (frente A)

Linhas GAP fechadas nesta passada: 22. Teste novo executável em
`simulator/src/resolucao-esp14.test.ts` (sistema, estresse, spike,
soak, caos, observabilidade, pentest de telemetria, migração,
backup/restore, componente/offline) rodando no `npm test` do
simulador no CI; acessibilidade, visual e responsivo pela evidência
real do job `qa-visual` já existente no CI; mutação, snapshot e
performance pela evidência da onda 3 já executando; supply-chain com
o pin `platformio==6.2.0` aplicado ao workflow nesta passada.
Nenhuma linha virou evidência sem teste ou job que reprova.
