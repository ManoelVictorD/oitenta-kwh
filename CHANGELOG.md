# Changelog — oitenta-kwh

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
