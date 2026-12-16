# Matriz de testes — oitenta-kwh (baseline A65)

40 camadas enumeradas linha a linha: evidência executável, N/A por
**superfície inexistente** ou GAP nomeado com dono/prazo — nunca
silêncio, nunca N/A por custo/conveniência/improbabilidade
(enumeração completada na auditoria quíntupla 16/12/2026).
Superfícies: painel web estático (Pages), simulador TypeScript,
firmware ESP32 (lógica pura + bancada).

| # | Camada | Estado | Evidência / justificativa |
|---|--------|--------|---------------------------|
| 1 | Unidade | ✅ | Vitest (simulador/web) + Unity nativo (`test_meter`, `test_local_url`, `test_monotonic`) no CI |
| 2 | Componente | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Painel sem teste de componente isolado; coberto só via console-check |
| 3 | Integração | ✅ | Unity: ciclo+marcos integrados; parser de telemetria hostil no simulador |
| 4 | Contrato/API | N/A | Sem API/servidor; formato de telemetria interno validado por parser com teto/tipos |
| 5 | Sistema | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Sem teste ponta a ponta firmware→MQTT/webhook→painel (exige bancada) |
| 6 | E2E/UI | ✅ | Console-check Playwright/Chromium com interação real, console silencioso (A39) |
| 7 | Acessibilidade | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Sem auditoria axe/WCAG executável do painel |
| 8 | Visual | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Sem screenshot diff automatizado |
| 9 | Performance | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Painel estático sem orçamento medido (LCP/INP/CLS) |
| 10 | Carga | N/A | Sem servidor; hospedagem estática do GitHub Pages |
| 11 | Estresse | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Sem estresse de pulso/ADC nem do parser além do fuzz |
| 12 | Soak | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Aparelho 24/7 sem teste de longa duração; wrap de `millis()` corrigido e testado (`test_monotonic`), bancada longa pendente |
| 13 | Spike | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Pico de pulsos/reconexões sem teste dedicado (backoff MQTT implementado, sem teste) |
| 14 | SAST | ✅ | Semgrep ERROR bloqueia + SARIF no CI |
| 15 | DAST | ✅ | ZAP baseline no site publicado, HIGH bloqueia |
| 16 | IAST | N/A | Sem servidor instrumentável; SAST+DAST cobrem a superfície |
| 17 | SCA | ✅ | `npm audit` HIGH+, Trivy CRITICAL/HIGH, Socket, Dependabot com cooldown |
| 18 | Secret scan | ✅ | Gitleaks histórico (trava A51) + TruffleHog verified/unknown |
| 19 | Fuzz | ✅ | 10 mil entradas aleatórias + telemetria hostil no CI |
| 20 | Pentest | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Sem teste adversário registrado do firmware/LAN nesta passada |
| 21 | Mutação | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Superfície existe (motor do ciclo); sem ferramenta de mutação ainda |
| 22 | Property-based | ✅ | Invariantes geradas no fuzz do simulador (marcos únicos, projeção) |
| 23 | Snapshot | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Saídas conferidas por asserção; sem snapshot revisado |
| 24 | Compatibilidade | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Sem matriz de navegadores executada |
| 25 | Dispositivo | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Painel sem teste em aparelho real; ESP32 em bancada é a camada 39 |
| 26 | Responsivo | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | CSS responsivo sem teste de breakpoints/overflow |
| 27 | Offline/PWA | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Firmware funciona sem rede por desenho; painel sem service worker nem teste offline |
| 28 | Migração/dados | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Estado em `Preferences` sem versionamento/migração testados |
| 29 | Backup/restore | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Sem drill de restore do acumulado; correção manual pela leitura do medidor é o caminho atual |
| 30 | Caos/resiliência | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Wi-Fi/broker fora do ar: backoff implementado, sem teste de falha injetada |
| 31 | Observabilidade | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Uptime do Pages ✅; firmware sem log/métrica de saúde testado |
| 32 | Aceitação | ✅ | Critérios da dor em teste: marcos 50/65/75/80, projeção, orçamento |
| 33 | Regressão | ✅ | Suítes completas a cada push/PR no CI |
| 34 | Smoke | ✅ | Uptime horário + console-check no site publicado |
| 35 | Exploratório | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Sem sessão exploratória registrada |
| 36 | i18n | N/A | Produto pt-BR por definição (Tarifa Social brasileira) |
| 37 | Usabilidade | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Sem teste com usuário real registrado |
| 38 | LGPD | ✅ | Nenhum dado pessoal coletado; telemetria só de consumo, rede local/TLS |
| 39 | Firmware/HIL | N/A em CI | Sem hardware no runner — correto declarar N/A em CI; lógica coberta nativa (Unity) e build `esp32dev` no CI; bancada ESP32+SCT-013 é manual do dono |
| 40 | Supply-chain | ⚠️ GAP nomeado (dono: Pôti, prazo: 2026-12-21) | Actions por SHA + `actions.lock`, zizmor, Scorecard, SBOM ✅; falta pin de hash da plataforma/lib PlatformIO e do `pip install platformio` no CI (Python pinado em 3.12.16) |

Nota fora das camadas: canário A49 pendente de plantio — a trava
`canary-trava.yml` é estrita e falha até a URL https estar no
README e no THREAT-MODEL (declarado, sem maquiagem).
