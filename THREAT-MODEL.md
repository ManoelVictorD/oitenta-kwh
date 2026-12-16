# Modelo de ameaças — oitenta-kwh

Superfícies: painel web estático (Pages), simulador TypeScript, firmware
ESP32 local (sensor isolado, LED/buzzer/botão, Wi-Fi/MQTT/webhook local
opcionais) e a cadeia de suprimentos (npm, PlatformIO, GitHub Actions).
Sem back-end, sem contas, sem dado pessoal. Medição indicativa, não oficial
da distribuidora — decisão financeira nunca deve depender só deste aparelho.

## Ameaças e controles

| # | Ameaça | Controle |
|---|---|---|
| T1 | Segredo (Wi-Fi/MQTT) commitado | `secrets.h` no `.gitignore`, Gitleaks `[extend]` (A51), TruffleHog verify, secret scanning + push protection, pre-commit |
| T2 | Dependência comprometida (npm/PlatformIO/Actions) | lockfiles, `npm audit`, Socket Firewall, Dependabot cooldown 7d, actions por SHA + `actions.lock`, dependency review |
| T3 | XSS / injeção no painel | zero `innerHTML` com dado não escapado (escape em todo texto dinâmico), CSP `default-src 'self'`, sem dependência externa |
| T4 | Clickjacking do painel | frame-buster em `main.ts` (Pages não permite `frame-ancestors` por header) |
| T5 | Telemetria vazando para fora de casa / alerta forjado na LAN | webhook só aceita endereço local por parsing real de URL/host (`local_url.h`: recusa `192.168.evil`, `localhost@evil`, 172 fora de 16–31) e assina o corpo com HMAC-SHA256 quando `ALERT_WEBHOOK_SECRET` está configurado (fail-closed: sem assinatura, não sai); MQTT em claro só aceita broker local, fora de casa exige TLS 8883 com CA (`MQTT_TLS`/`MQTT_CA_CERT`, fail-closed sem CA); payload sem dado pessoal |
| T6 | Payload de telemetria hostil quebrando o painel | parser com teto de tamanho, tipos validados, valores clampados, fuzz em CI |
| T7 | Leitura absurda do sensor (ruído, ADC saturado) | saneamento com teto físico, amostras inválidas contadas e descartadas, ruído < 5 W zerado |
| T8 | Choque elétrico na instalação | sensor isolado (SCT-013/pulso óptico), proibição explícita de ligação direta, guia de fiação com aviso |
| T9 | Família confiar na estimativa como conta oficial | ressalva "medição indicativa, não oficial" no painel, README e firmware |
| T10 | Workflow comprometido (token, script injection) | permissões mínimas por job, `persist-credentials: false`, zizmor, timeout em todo job, sem `pull_request_target` |
| T11 | Perda do acumulado do ciclo (queda de energia) | estado persistido em NVS (`Preferences`) a cada marco/minuto e restaurado no boot |
| T12 | Alerta repetido ou perdido | cada marco dispara uma vez por ciclo (máscara persistida), LED permanente mostra o nível |

## Cobertura por catálogo (A57–A64)

- **A57 — catálogo autoritativo:** ameaças mapeadas contra OWASP Top 10:2025
  (web), OWASP IoT Top 10 e catálogo interno de 40 ameaças. Cobertura
  absoluta não é declarada; gaps nomeados abaixo.
- **A58 — ASVS por risco:** painel estático sem autenticação — ASVS L1 nos
  itens aplicáveis (validação de entrada, CSP, sem dado sensível). Sem
  sessão, sem upload, sem API: itens de autenticação/autorização são N/A por
  superfície inexistente.
- **A59 — LLM/agente/MCP:** N/A por superfície inexistente — não há IA,
  agente nem MCP neste projeto; nenhum texto externo é executado.
- **A60 — KEV ∩ inventário:** dependências de runtime zero no painel;
  devDependencies e PubSubClient conferidas contra alertas do Dependabot e
  KEV na auditoria recorrente do programa.
- **A61 — SLSA/proveniência:** SBOM CycloneDX em CI, actions por SHA com
  lockfile verificado, build reproduzível a partir dos lockfiles. Release
  assinada de firmware é gap nomeado (distribuição é via código-fonte).
- **A62 — superfície IoT:** trilha própria — sensor isolado, rede local,
  sem porta aberta no ESP32, sem OTA, sem nuvem. Firmware atualizado por
  cabo USB pelo dono. MQTT: TLS 8883 configurável com CA obrigatória ou
  broker local em claro (trava no firmware); webhook local com HMAC
  opcional fail-closed. Secure boot, flash encryption, debug fechado e
  OTA assinado são GAP nomeado abaixo — não silenciados.
- **A63 — humano/físico:** botão físico vira o ciclo (acesso físico à casa é
  o perímetro); orientação de regularização evita golpe de "taxa da Tarifa
  Social" — o aviso oficial é sempre gratuito via CRAS/distribuidora.
- **A64 — detecção/resposta exercitada:** plano em
  `docs/INCIDENT-RESPONSE.md`; canário A49 como tripwire (pendente, abaixo);
  uptime do Pages monitorado por workflow horário com issue de alerta.

## Canário (A49)

- **Estado em 16/12/2026: NÃO plantado.** A criação em canarytokens.org foi
  tentada uma vez neste ambiente e não devolveu URL utilizável; nenhuma URL
  foi inventada. A trava `.github/workflows/canary-trava.yml` (com entrada
  em `workflows:` do `actions.lock`; checkout já constava em
  `dependencies:`) **falha até o plantio** — comportamento correto e exceção
  declarada no README. Plantio: canarytokens.org, tipo URL/DNS, memo
  `oitenta-kwh-readme`; depois colar a URL https aqui e no README, nunca
  acessando a URL do canário.

## Gaps nomeados (sem maquiagem)

1. Canário A49 pendente de plantio (acima) — único check vermelho esperado.
2. Firmware sem assinatura de release/OTA (A61 parcial): distribuição por
   código-fonte auditável; quem compila é o dono.
3. **GAP nomeado — OTA assinado, secure boot, flash encryption e debug
   (JTAG/UART) fechado** (dono: Pôti, prazo: 2026-12-21): não
   implementável nesta passada sem bancada — secure boot/flash
   encryption gravam eFuse (irreversível) e exigem ESP32 físico para
   validar; sem flash encryption, credencial compilada no binário e
   estado em `Preferences` são legíveis com acesso físico ao aparelho.
   Sem OTA, correção em campo é só por USB. Decisão de bancada e
   procedimento de provisionamento entram no prazo acima; até lá, o
   perímetro é o acesso físico à casa (A63).
4. Calibração do SCT-013 é manual (`kAmpsPerCount`): erro de calibração
   desloca a estimativa — mitigado pela ressalva de medição indicativa e
   pela leitura manual de correção.
