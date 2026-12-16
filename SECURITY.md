# Segurança — oitenta-kwh

## Reportar uma vulnerabilidade

Use o **Private Vulnerability Reporting** do GitHub neste repositório
(aba Security → Report a vulnerability) ou escreva para
victorduarterabelo@gmail.com. Não abra issue pública com detalhe explorável
antes da correção. Resposta inicial em até 7 dias.

## Escopo e desenho

- Painel web estático (GitHub Pages), zero dependências de runtime, zero
  requisições a terceiros, CSP via meta + frame-buster, console silencioso.
- Firmware ESP32 local: telemetria só na rede de casa (MQTT do usuário,
  webhook restrito a endereço local). Nenhum dado pessoal é coletado,
  armazenado ou transmitido.
- Segredos (Wi-Fi/MQTT) vivem em `firmware/src/secrets.h`, fora do git
  (`.gitignore` + Gitleaks + TruffleHog + secret scanning com push protection).

## Controles em CI

Testes (simulador + Unity nativo), lint, typecheck, build web e firmware,
`npm audit` (HIGH/CRITICAL bloqueiam), Gitleaks com `[extend] useDefault`
(trava A51), TruffleHog com verificação de validade, Trivy (SARIF),
Semgrep (SARIF), ZAP baseline contra o site publicado (HIGH bloqueia),
OSSF Scorecard, Socket Firewall, SBOM CycloneDX, dependency review em PR,
zizmor nos workflows e actions fixadas por SHA com `actions.lock`
verificado. Dependabot com cooldown de 7 dias.

## Segurança elétrica (não é só software)

O sensor de corrente é isolado (SCT-013 abraçadeira) e a entrada de pulso é
óptica/contato seco. **Nunca** ligue o ESP32 direto na rede elétrica.
Ver `docs/fiacao.md`. A medição é indicativa, não oficial da distribuidora.

## Versões suportadas

A versão no `main` é a suportada. Correções de segurança entram direto no
`main` com CI verde.
