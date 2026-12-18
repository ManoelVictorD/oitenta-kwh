# Oitenta kWh — guardião do teto gratuito da Tarifa Social

[![CI](https://github.com/ManoelVictorD/oitenta-kwh/actions/workflows/ci.yml/badge.svg)](https://github.com/ManoelVictorD/oitenta-kwh/actions/workflows/ci.yml)
[![Pages](https://github.com/ManoelVictorD/oitenta-kwh/actions/workflows/pages.yml/badge.svg)](https://github.com/ManoelVictorD/oitenta-kwh/actions/workflows/pages.yml)
[![Secret scan](https://github.com/ManoelVictorD/oitenta-kwh/actions/workflows/secret-scan.yml/badge.svg)](https://github.com/ManoelVictorD/oitenta-kwh/actions/workflows/secret-scan.yml)

**Painel ao vivo:** https://manoelvictord.github.io/oitenta-kwh/

A Lei 15.235/2025 consolidou **100% de gratuidade nos primeiros 80 kWh/mês**
para famílias do CadÚnico (renda per capita até meio salário mínimo) e
beneficiários do BPC. O problema prático: o consumo do ciclo só aparece na
conta. Estourar por poucos kWh transforma gratuidade em fatura do excedente —
e, para quem vive de benefício, essa conta compete com comida e remédio.

O **oitenta-kwh** guarda o teto: um ESP32 com sensor de corrente isolado
acompanha o consumo do ciclo em tempo real, projeta o fechamento e alerta em
**50, 65 e 75 kWh** — antes dos 80 acabarem — com orientação do que desligar
primeiro. Sem hardware, o painel web simula tudo no navegador.

> **Medição indicativa, não oficial:** quem mede para a conta é o medidor da
> distribuidora. Este projeto é um guardião do teto, não um medidor certificado
> nem substitui a leitura oficial.

> **Regularização até 30/04/2027:** quem tem Tarifa Social com titularidade ou
> endereço divergente do CadÚnico/BPC precisa regularizar junto à
> distribuidora até **30 de abril de 2027** para não perder o benefício
> (Lei 15.235/2025). O CRAS ajuda sem custo.

## O que ele faz

- **Consumo do ciclo em tempo real** (kWh acumulados desde a leitura).
- **Projeção de fechamento** pelo ritmo médio diário e **orçamento diário**
  para fechar dentro dos 80 kWh.
- **Alertas em 50 / 65 / 75 / 80 kWh**: LED verde/amarelo/vermelho, buzzer e,
  com Wi-Fi, telemetria só na rede de casa (MQTT/webhook local).
- **Orientação do que desligar**: catálogo de aparelhos com potência típica,
  consumo por ciclo e economia de cortar metade do uso, do maior vilão ao menor.
- **Histórico de ciclos**: quantos fecharam dentro do gratuito, média,
  sequência atual e exportação CSV.
- **Simulador sem hardware**: o mesmo motor do firmware roda no navegador —
  ligue aparelhos, simule dias e veja o alerta chegar antes de montar nada.

## Como rodar o painel (sem hardware)

```bash
cd web
npm ci
npm run dev        # desenvolvimento local (127.0.0.1)
npm run build      # build de produção em web/dist
```

Testes do simulador (lógica do ciclo, aparelhos, histórico, telemetria, fuzz):

```bash
cd simulator
npm ci
npm test
```

## Hardware (ESP32)

| Item | Para quê | Observação |
|---|---|---|
| ESP32 DevKit | cérebro do guardião | qualquer placa esp32dev |
| SCT-013-030 (abraçadeira) | medir a corrente da casa | abraça o fio isolado, **sem cortar nada** |
| Resistores 10 kΩ ×2 + capacitor 10 µF | polarizar o sinal do SCT-013 no ADC | divisor em Vcc/2 (ver `docs/fiacao.md`) |
| LEDs verde/amarelo/vermelho + resistores 220 Ω | nível do ciclo de relance | pinos 25/26/14 |
| Buzzer ativo 3,3 V | alerta sonoro nos marcos | pino 32 |
| Botão (push-button) | virar o ciclo na leitura nova (segurar 3 s) | pino 33 |
| Fonte USB 5 V | alimentação | tomada comum, longe do quadro |

Alternativa ao SCT-013: entrada de **pulso do medidor** (contato seco ou
sensor óptico sobre o LED do medidor), pino 27, com `PULSES_PER_KWH`
conferido na placa do medidor.

```bash
cd firmware
pio test -e native     # testes Unity da lógica pura
pio run -e esp32dev    # build do firmware
pio run -e esp32dev -t upload
```

Credenciais de Wi-Fi/MQTT vão em `firmware/src/secrets.h` (copie de
`secrets.h.example`; o arquivo real está no `.gitignore` e nunca é
commitado). Sem `secrets.h`, o aparelho roda 100% local: LED + buzzer.

**Segurança elétrica:** nunca ligue o ESP32 direto na rede elétrica. O
SCT-013 é isolado por construção e a entrada de pulso é óptica/contato seco.
Detalhes e esquema em [`docs/fiacao.md`](docs/fiacao.md). Se não tiver
certeza do que está fazendo no quadro de luz, chame um eletricista — o
simulador já entrega o valor sem abrir quadro nenhum.

## Estrutura

```
simulator/   lógica pura em TypeScript (ciclo, aparelhos, motor, histórico, telemetria) + testes
web/         painel Vite + TypeScript, zero dependências de runtime, zero requisições externas
firmware/    ESP32 (PlatformIO/Arduino) + testes nativos Unity da mesma lógica
docs/        arquitetura, fiação, matriz de testes, resposta a incidente
```

Matriz de testes das 40 camadas (evidência, N/A ou GAP nomeado):
[`docs/MATRIZ-TESTES.md`](docs/MATRIZ-TESTES.md).

## Privacidade e segurança

- **Nenhum dado pessoal**: a telemetria carrega só kWh do ciclo, dia do ciclo
  e potência instantânea. Nada sai da rede de casa: o webhook só aceita
  endereço local conferido por parsing real da URL (domínio disfarçado e
  `localhost@outro` são recusados) e assina o corpo com HMAC-SHA256 quando
  `ALERT_WEBHOOK_SECRET` está configurado; o MQTT é TLS na porta 8883
  com CA + credencial por dispositivo (`MQTT_TLS`/`MQTT_CA_CERT` em
  `secrets.h`, fail-closed sem CA/credencial; texto claro 1883 só na
  bancada local explícita, sem credencial/comando).
- Painel estático com CSP via meta, frame-buster, console silencioso (A39)
  verificado em CI, zero requisições a terceiros.
- CI completo: testes, lint, build, firmware ESP32 + Unity, Gitleaks,
  TruffleHog `--verify`, Trivy, Semgrep, ZAP, Scorecard, Socket, SBOM,
  actions fixadas por SHA com lockfile. Ver [`SECURITY.md`](SECURITY.md) e
  [`THREAT-MODEL.md`](THREAT-MODEL.md).

- **Canary token (A49) plantado em 16/12/2026:** https://eqiv55pgeqataplv09ukt4hj7.canarytokens.com/ — tripwire de detecção (web bug, memo conforme o repositório); se alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca acessada por nós; a trava `canary-trava` confere a presença aqui e no THREAT-MODEL sem acessar a URL.

## Fontes (consultadas em 16/12/2026)

- **Lei 15.235/2025** — gratuidade dos primeiros 80 kWh/mês da Tarifa Social
  (CadÚnico até meio salário mínimo per capita e BPC) e prazo de
  regularização de titularidade/endereço até 30/04/2027.
- **ANEEL, 27/11/2026** — bandeira tarifária de dezembro/2026 verde.
- Potências de eletrodomésticos: valores típicos de placa do mercado
  brasileiro (dezembro/2026); o consumo real varia por aparelho e uso.

## Licença

MIT — ver [`LICENSE`](LICENSE).

## Como usar

Abra o `index.html` da demonstração (link no topo) ou sirva a pasta com qualquer servidor estático local.

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
