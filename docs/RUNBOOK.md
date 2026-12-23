# Runbook: oitenta-kwh

## Serviço
Guardião do teto gratuito de 80 kWh/mês da Tarifa Social (Lei 15.235/2025).
Três peças: painel web estático em `web/` publicado em
https://manoelvictord.github.io/oitenta-kwh/ , simulador em `simulator/`
(alertas em 50, 65 e 75 kWh e projeção de fechamento do ciclo) e firmware
ESP32 em `firmware/` com sensor de corrente isolado, telemetria só na rede
de casa via MQTT do usuário ou webhook restrito a endereço local. Medição é
indicativa, nunca oficial: quem mede para a conta é o medidor da
distribuidora.

## Subida
1. Painel: `cd web && npm ci && npm run typecheck && npm run lint && npm run build`
2. Simulador: `cd simulator && npm ci && npm test && npm run typecheck`
3. Firmware: compilar com PlatformIO usando `firmware/platformio.ini`;
   segredos de Wi-Fi e MQTT vivem em arquivo local fora do repositório
   (modelo em `firmware/secrets.h.example`), nunca commitados.
4. Publicação do painel pelo workflow `pages.yml`; release pelo
   `release.yml`. Não gravar firmware em aparelho de terceiro sem conferir
   partições OTA em `firmware/partitions_ota_ab.csv`.

## Verificação de saúde
- `uptime.yml` verde e painel abrindo com console silencioso
  (`cd web && npm run console-check` contra o build).
- Simulação de ciclo cruzando 50, 65 e 75 kWh dispara os três alertas e a
  projeção de fechamento muda de forma coerente.
- Limiar do SLO (`docs/SLO.md`) para painel do teto de 80 kWh: orçamento de erro mensal de 1% das
  verificações de uptime de `oitenta-kwh`; alerta só fecha com recuperação verificada.

## Sintomas e diagnóstico
- Painel fora do ar ou em branco: conferir `pages.yml` e `uptime.yml` no
  HEAD, depois `cd web && npm run build && npm run preview` local; bundle
  ausente costuma ser build quebrado, não problema do Pages.
- Alerta não dispara no limiar: reproduzir no simulador com `npm test` em
  `simulator/`; conferir limiares 50/65/75 e a projeção antes de mexer no
  firmware.
- ESP32 não publica telemetria: checar rede local, credenciais locais de
  Wi-Fi/MQTT e as guardas em `firmware/mqtt_guard.h` e
  `firmware/local_url.h`, que recusam destino fora da rede de casa por
  desenho. Webhook externo recusado é comportamento esperado, não defeito.
- Leitura absurda de consumo: conferir fiação e isolamento do sensor
  conforme `docs/fiacao.md` e `docs/FIRMWARE.md`; nunca orientar abrir
  quadro energizado, a medição é indicativa.
- OTA recusada: verificar assinatura e partição A/B em
  `firmware/esp09_ota.h` e `docs/PROVISIONAMENTO-ESP09.md`.

## Mitigação
- Painel quebrado: republicar o último build bom pelo `pages.yml`.
- Firmware com defeito de leitura: desligar o alerta automático e avisar
  que a medição está suspensa; nunca deixar número errado guiando a família
  a estourar o teto gratuito.

## Rollback
Seguir `docs/ROLLBACK.md`: restaurar a última tag boa (redeploy do commit
da tag no Pages; firmware pela imagem da release anterior), verificar
painel, console e suítes, registrar no `CHANGELOG.md`. Dado local do
usuário não é tocado.

## Escalação e contato
Responsável por `oitenta-kwh`: Manoel Victor Duarte. Segurança: Private Vulnerability
Reporting do GitHub ou victorduarterabelo@gmail.com, resposta inicial em
até 7 dias (`SECURITY.md`). Uso: issue com template, sem dado pessoal nem
credencial de Wi-Fi ou MQTT.

## Pós-incidente
Causa, impacto, correção e trava nova registrados na mesma passada; se o
incidente envolveu leitura elétrica, a lição entra também em
`docs/FIRMWARE.md`.
