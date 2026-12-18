# Changelog — oitenta-kwh

## Não lançado — segurança ESP-09 (2026-12-18)

- **MQTT no padrão seguro:** o padrão entregue era texto claro na porta
  1883 com TLS opcional — credencial e consumo em tempo real (presença/
  rotina da casa) legíveis na LAN. Agora o padrão é TLS na 8883 com CA
  fixada (`MQTT_CA_CERT`) e credencial por dispositivo, fail-closed sem
  CA ou sem credencial (decisão pura `MqttTransportDecision` em
  `firmware/src/mqtt_guard.h`, com testes Unity). Texto claro na 1883 só
  com a flag explícita de bancada local `MQTT_BENCH_PLAINTEXT_LOCAL=1`,
  broker local, sem credencial real e sem comando MQTT — modo de teste
  inseguro, nunca instalação. Configuração antiga em claro é recusada
  (alerta local continua); migre o broker para TLS 8883 e preencha CA +
  usuário/senha em `secrets.h`.

## 1.0.0 — 2026-12-16

- Lançamento: guardião do teto gratuito de 80 kWh/ciclo da Tarifa Social
  (Lei 15.235/2025), com alertas em 50/65/75/80 kWh.
- Painel web + simulador sem hardware: consumo do ciclo, projeção de
  fechamento, orçamento diário, orientação do que desligar, histórico de
  ciclos e aviso de regularização de titularidade até 30/04/2027.
- Firmware ESP32 (PlatformIO): SCT-013 ou pulso do medidor, LEDs, buzzer,
  botão de virar ciclo, NVS, telemetria local MQTT/webhook.
- Testes: Vitest (lógica, motor, histórico, telemetria, fuzz) e Unity
  nativo do firmware; CI completo de segurança; Pages publicado.
- Canário A49 pendente de plantio com trava ativa (exceção declarada).
