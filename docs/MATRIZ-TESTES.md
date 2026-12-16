# Matriz de testes — oitenta-kwh

Todas as camadas aplicáveis à superfície do projeto (site estático +
simulador + firmware ESP32). Camada sem superfície é N/A justificado,
nunca "improvável".

| Camada | Como | Onde roda | Estado |
|---|---|---|---|
| Unidade (lógica do ciclo) | Vitest: níveis, projeção, orçamento, marcos | CI `test` | ✅ |
| Unidade (aparelhos/orientação) | Vitest: catálogo, economia, ordenação | CI `test` | ✅ |
| Unidade (motor/histórico/telemetria) | Vitest: alertas únicos, CSV, parser | CI `test` | ✅ |
| Fuzz/property | 10 mil entradas aleatórias + telemetria hostil | CI `test` | ✅ |
| Unidade firmware (C++ puro) | Unity nativo: integração, marcos, inválidos | CI `firmware` | ✅ |
| Build firmware ESP32 | PlatformIO `esp32dev` | CI `firmware` | ✅ |
| Typecheck + lint web | `tsc` estrito + ESLint | CI `test` | ✅ |
| Build web | Vite | CI `test`/`console`/Pages | ✅ |
| Console silencioso (A39) | Playwright + Chromium, interação real | CI `console` | ✅ |
| Dependências | `npm audit` HIGH+, lockfile × versões comprometidas | CI `audit` | ✅ |
| Segredos | Gitleaks (histórico) + TruffleHog verify | CI `gitleaks`/`secret-scan` | ✅ |
| SAST | Semgrep ERROR bloqueia + SARIF | CI `semgrep` | ✅ |
| SCA/arquivos | Trivy CRITICAL/HIGH + SARIF | CI `trivy` | ✅ |
| DAST | ZAP baseline no site publicado, HIGH bloqueia | `zap.yml` | ✅ |
| Cadeia de suprimentos | Scorecard, Socket, SBOM, dependency review, zizmor, actions.lock | workflows | ✅ |
| Uptime | check horário do Pages + issue de alerta | `uptime.yml` | ✅ |
| Canário A49 | trava falha até plantio da URL | `canary-trava.yml` | ⚠️ pendente (declarado) |
| E2E hardware (HIL) | ESP32 + SCT-013 em bancada | manual, dono | N/A em CI: sem hardware no runner; lógica coberta nativa |
| API/back-end/banco | — | — | N/A: superfície inexistente |
| Mobile/desktop nativo | — | — | N/A: superfície inexistente (painel responsivo) |
| Carga/performance | site estático, sem servidor | — | N/A: superfície inexistente |
