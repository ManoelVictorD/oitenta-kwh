# SLO e recuperação — Oitenta kWh — guardião do teto gratuito da Tarifa Social

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Alerta de queima em múltiplas janelas (A196, ESP-10)

Serviço medido: a página do guardião e o simulador publicados no GitHub Pages. Sonda: verificação horária do workflow de uptime sobre a página publicada. Orçamento de erro da
janela de 30 dias: 1% das verificações. Taxa de queima é a razão entre a
taxa de erro observada na janela e a taxa admitida pelo orçamento;
queima 1 consome o orçamento exatamente no ritmo da janela.

| Severidade | Janela longa | Janela curta | Limiar nas duas | Ação |
| --- | --- | --- | --- | --- |
| Chamado imediato | 1 h | 5 min | queima acima de 14,4 | tratar como incidente em curso e abrir o procedimento de resposta |
| Chamado imediato | 6 h | 30 min | queima acima de 6 | incidente, com congelamento de mudança nova até estabilizar |
| Tarefa priorizada | 24 h | 2 h | queima acima de 3 | correção na frente da fila, sem chamado fora de hora |
| Tarefa de revisão | 72 h | 6 h | queima acima de 1 | revisar causa e orçamento antes de gastar o restante |

A janela curta é um doze avos da longa e precisa confirmar a longa:
alerta só dispara com as duas acima do limiar, para uma falha já
recuperada não acordar ninguém e uma falha nova não esperar a
janela longa fechar. Como a sonda é horária, as janelas de 1 h e 5 min são lidas em verificações consecutivas equivalentes e a granularidade honesta é a da sonda: uma falha isolada abre tarefa, e só falha repetida nas duas janelas vira chamado. A cada disparo registram-se precisão
(alerta verdadeiro ou falso), cobertura (incidente detectado ou
perdido), tempo até detectar e tempo até rearmar depois da
recuperação; limiar sem essas quatro medidas revisadas na rotação
de especialistas é considerado não calibrado. Fonte do método:
Google SRE Workbook, capítulo 5, Alerting on SLOs.

## Quando chamar uma pessoa (ESP-20, 2026-12-31)

Chamar uma pessoa so quando tres condicoes vierem juntas: a pagina
do guardiao ou o simulador fora do ar para quem confere o teto, uma
acao concreta disponivel na hora (republicar a pagina, corrigir a
projecao, reverter a mudanca) e impacto visivel em quem decide o
consumo da casa naquele dia. Sonda isolada que se recupera sozinha
abre tarefa de revisao, porque acordar alguem por ruido treina a
equipe a ignorar o chamado que importa, que e o da familia prestes
a perder a gratuidade sem aviso.
