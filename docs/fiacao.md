# Fiação e materiais — oitenta-kwh

> **Segurança elétrica primeiro:** nunca ligue o ESP32 direto na rede
> elétrica. O sensor de corrente é uma abraçadeira isolada e a entrada de
> pulso é óptica ou contato seco. Se não tiver certeza do que está fazendo
> no quadro de luz, chame um eletricista — ou use só o simulador, que já
> entrega o valor sem abrir quadro nenhum.

## Lista de materiais

| Item | Especificação |
|---|---|
| ESP32 DevKit | placa `esp32dev`, alimentada por USB 5 V |
| SCT-013-030 | transformador de corrente de abraçadeira, saída 1 V |
| Resistores | 2× 10 kΩ (divisor), 3× 220 Ω (LEDs) |
| Capacitor | 10 µF (filtro do divisor) |
| LEDs | verde, amarelo, vermelho (5 mm) |
| Buzzer | ativo 3,3 V |
| Botão | push-button momentâneo |
| Protoboard + jumpers | montagem sem solda |

## Ligações

| Sinal | Pino ESP32 | Ligação |
|---|---|---|
| Corrente (SCT-013) | GPIO 34 (ADC1) | saída do SCT-013 no nó do divisor 10 kΩ/10 kΩ entre 3,3 V e GND, capacitor 10 µF do nó ao GND |
| Pulso do medidor | GPIO 27 | contato seco/óptico para GND (pull-up interno) |
| LED verde | GPIO 25 | via resistor 220 Ω |
| LED amarelo | GPIO 26 | via resistor 220 Ω |
| LED vermelho | GPIO 14 | via resistor 220 Ω |
| Buzzer | GPIO 32 | direto (ativo 3,3 V) |
| Botão virar ciclo | GPIO 33 | para GND (pull-up interno), segurar 3 s |

## Instalação do sensor

1. Desligue o disjuntor geral antes de abrir o quadro.
2. Abraçadeira do SCT-013 em **um único fio** de fase da saída do disjuntor
   geral — nunca fase+neutro juntos (os campos se cancelam e marca zero).
3. Feche o quadro, religue, alimente o ESP32 por fonte USB comum.
4. Calibre `kAmpsPerCount` em `firmware/src/main.cpp` comparando com um
   aparelho conhecido (ex.: ferro de 1000 W ligado sozinho) e confira
   `MAINS_VOLTAGE` (127 ou 220) em `secrets.h`.
5. Na leitura da distribuidora, segure o botão por 3 s para virar o ciclo.

## Alternativa: pulso do medidor

Medidores eletrônicos piscam um LED por fração de kWh (constante na placa,
ex.: 1000 imp/kWh). Sensor óptico sobre o LED ou saída de pulso do medidor
ligada ao GPIO 27, com `PULSES_PER_KWH` ajustado. Sem abrir quadro e sem
tocar em fio energizado — a opção mais segura onde o medidor é acessível.

## Limites honestos

- Corrente × tensão nominal estima potência; fator de potência de motores
  e fontes desloca a estimativa. É guardião do teto, não medidor oficial.
- A leitura manual de correção (painel/botão) realinha o acumulado com o
  medidor da distribuidora sempre que a família conferir.
