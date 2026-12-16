# Arquitetura — oitenta-kwh

## Visão

Três peças, uma lógica só:

```
[ SCT-013 / pulso ] -> [ ESP32: firmware ] --MQTT/webhook local--> [ rede de casa ]
                              |
                       LED + buzzer + botão
[ navegador ] -> [ painel web + simulador ]  (mesma lógica, sem hardware)
```

- **`simulator/`** — lógica pura em TypeScript: `cycle.ts` (níveis,
  projeção, orçamento, marcos), `appliances.ts` (catálogo e orientação),
  `engine.ts` (motor do ciclo com alertas únicos), `history.ts` (ciclos
  fechados), `telemetry.ts` (parser desconfiado do payload do ESP32).
  Testada com Vitest, incluindo fuzz de entrada hostil.
- **`web/`** — painel Vite + TypeScript que importa o simulador. Zero
  dependências de runtime, zero requisições externas, CSP via meta,
  frame-buster, console silencioso verificado em CI (A39).
- **`firmware/`** — ESP32/Arduino via PlatformIO. `meter.h/.cpp` espelham
  a lógica do ciclo em C++ puro (testes Unity nativos); `main.cpp` cuida
  de ADC/pulso, LEDs, buzzer, botão, NVS, Wi-Fi/MQTT/webhook local.

## Decisões

- **Local primeiro:** sem Wi-Fi o aparelho cumpre tudo (LED/buzzer/NVS).
  Rede é opcional e só fala com a casa (webhook restrito a endereço local).
- **Sem nuvem, sem conta, sem dado pessoal:** telemetria = kWh, dia do
  ciclo, potência instantânea. LGPD por desenho: não há o que vazar.
- **Medição indicativa:** o sensor estima; o medidor da distribuidora
  decide a conta. A ressalva aparece no painel, no README e no firmware.
- **Marcos únicos por ciclo:** máscara de alertas disparados, persistida
  em NVS — queda de energia não repete nem perde alerta.
- **Custo zero:** GitHub Pages + Actions gratuitos, hardware de prateleira.

## Fluxo do ciclo

1. Leitura da distribuidora → botão segurado 3 s zera o ciclo.
2. Amostras de potência (1 s) e/ou pulsos acumulam kWh.
3. Cruzou 50/65/75/80 → buzzer + LED do nível + telemetria de alerta.
4. Painel projeta o fechamento e ordena o que desligar primeiro.
5. Fim do ciclo → histórico guarda o fechamento; volta ao passo 1.
