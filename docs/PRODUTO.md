# Produto — Oitenta kWh — guardião do teto gratuito da Tarifa Social



## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## ESP-01 Produto: práticas vigentes (passada de 26/12/2026)

Registro de produto sem número inventado: hipótese aparece como hipótese, sem amostra, usuário ou métrica afirmada. Medição é local quando existir, sem telemetria de terceiros afirmada.

### Feature toggles com ciclo de vida

Fonte: Hodgson e Fowler, Feature Toggles. Todo toggle admitido tem tipo, dono, prazo ou condição de remoção e teste nos dois estados; experimento só liga com hipótese e métrica de guarda registradas antes.

| Toggle | Tipo | Dono | Remoção | Teste nos dois estados |
|---|---|---|---|---|
| simulador sem hardware no navegador | liberação | mantenedor | remover quando o painel exigir hardware por decisão registrada | simulado e medido seguem o mesmo motor de ciclo |
| telemetria MQTT e webhook só na rede de casa | permissão | mantenedor | remover se a telemetria sair da rede local por desenho novo | com Wi-Fi alerta na rede local e sem Wi-Fi alerta no aparelho |

### Árvore de oportunidade e solução (OST)

North Star (definição registrada, sem telemetria afirmada): ciclos de consumo acompanhados até o fechamento dentro dos 80 kWh gratuitos da Tarifa Social, com alerta antes do teto acabar. Definição registrada sem telemetria coletada hoje; medição local, sem inventar dado.

Oportunidades a partir da dor real:
- consumo do ciclo só aparece na conta, quando já estourou
- estourar por poucos kWh transforma gratuidade em fatura
- família não sabe o que desligar primeiro para caber no teto
- medição indicativa pode ser confundida com leitura oficial

Soluções comparadas:

| Solução | Decisão | Motivo |
|---|---|---|
| ESP32 com sensor isolado, projeção e alertas em 50, 65 e 75 kWh | adotada | avisa antes dos 80 acabarem, sem cortar fio |
| conferir o medidor da distribuidora todo dia | descartada | trabalho manual que a família não sustenta |
| cortar a energia ao atingir o teto | descartada | punição em vez de orientação, fora do desenho |

Hipótese e teste de suposição com limiar antes de construir: alerta antes do teto com orientação do que desligar faz a família fechar o ciclo dentro do gratuito. Teste: simulador com aparelhos ligados até o alerta; limiar hipotético de reconhecer o marco e a orientação sem ajuda. Sem amostra coletada.

### Kano (hipótese, sem amostra)

Classificação hipotética com 2 itens por classe nas classes obrigatória, desempenho, atrativa, indiferente e reversa, sem questionário aplicado e sem coeficiente inventado. Regra de decisão: obrigatória incompleta reprova lançamento; indiferente e reversa só permanecem ou são recusadas com a justificativa registrada.

| Funcionalidade | Classe Kano | Justificativa |
|---|---|---|
| alerta antes dos 80 kWh, em marcos declarados | obrigatória | avisar depois da conta não resolve a dor |
| sensor isolado, sem cortar fio | obrigatória | segurança elétrica é inegociável |
| projeção de fechamento e orçamento diário | desempenho | quanto mais cedo projeta, mais tempo de ajustar |
| orientação do que desligar, do maior vilão ao menor | desempenho | transforma alerta em ação |
| simulador sem hardware com o mesmo motor | atrativa | prova o valor antes de montar qualquer coisa |
| histórico de ciclos com exportação CSV | atrativa | mostra a sequência dentro do gratuito |
| tema visual do painel | indiferente | não guarda o teto; justificativa registrada |
| estatística decorativa de aparelhos | indiferente | ajuda pouco; mantida só com custo baixo |
| apresentar a medição como oficial da distribuidora | reversa | promessa falsa sobre a conta; recusada |
| enviar consumo da casa para nuvem de terceiros | reversa | dado da rotina sairia de casa; recusado |

### CD3: custo de atraso dividido pela duração

Custo de atraso por semana em ordem de grandeza declarada como estimativa de produto, unidade relativa de 1 a 10, sem dado financeiro medido. Duração até resultado utilizável em semanas. Fila ordenada da maior para a menor razão; dependência obrigatória e item de data fixa não são substituídos pela razão.

| Item candidato | Custo de atraso por semana (estimativa) | Duração até utilizável (semanas) | CD3 |
|---|---:|---:|---:|
| guia de montagem segura do sensor isolado com foto conferida | 9 | 1 | 9,00 |
| lembrete de regularização da Tarifa Social até 30/04/2027 | 8 | 1 | 8,00 |
| orçamento diário explicado em linguagem simples no painel | 6 | 2 | 3,00 |
| catálogo de aparelhos com potência típica revisado | 5 | 2 | 2,50 |
| resumo do ciclo para mostrar no CRAS | 4 | 2 | 2,00 |

### Pré-mortem

Premissa: daqui a um ano o produto fracassou de forma espetacular e pública. Causas plausíveis específicas, cada uma convertida em mitigação, sinal de alerta precoce ou decisão registrada, com dono:

- Causa: família confunde medição indicativa com conta oficial. Resposta: mitigação: aviso explícito de medição não oficial; dono: mantenedor.
- Causa: sensor mal abraçado mede errado e o alerta falha. Resposta: sinal precoce: guia de montagem e conferência no simulador; decisão: corrigir guia na mesma passada; dono: mantenedor.
- Causa: regra da gratuidade muda e o teto exibido fica velho. Resposta: mitigação: lei e data citadas e revisão a cada mudança; dono: mantenedor.
- Causa: buzzer e LED são ignorados na rotina da casa. Resposta: mitigação: marcos progressivos e orientação do que desligar; dono: mantenedor.
- Causa: telemetria local é exposta além da rede de casa. Resposta: mitigação: desenho só na rede local e segredo de webhook; dono: mantenedor.

### Mapeamento de suposições

Cada crença classificada em desejabilidade, viabilidade ou factibilidade e posicionada por importância e evidência observável. O quadrante importante e sem evidência é testado primeiro; opinião sem observação conta como ausência de evidência.

| Suposição | Tipo | Importância | Evidência | Teste do quadrante importante sem evidência | Decisão registrada |
|---|---|---|---|---|---|
| família quer alerta antes do teto, não a conta depois | desejabilidade | alta | baixa | simular o ciclo até o alerta e observar a reação | perseverar se o marco for entendido; pivotar o aviso se não for |
| orientação do que desligar é seguida na prática | desejabilidade | alta | baixa | tarefa de escolher o que desligar no simulador | perseverar se a escolha seguir o catálogo |
| sensor isolado mede perto o bastante para alertar | viabilidade | alta | média | comparar leitura indicativa com o medidor em bancada | perseverar indicativo; declarar margem com evidência |
| simulador convence antes de montar o hardware | viabilidade | média | baixa | usar o simulador sem montar nada | perseverar; reforçar o caminho sem hardware |
| orçamento diário é entendido em linguagem simples | desejabilidade | média | baixa | perguntar o significado do orçamento após simular | perseverar no texto; reescrever se confundir |
| firmware e painel cabem em manutenção curta | factibilidade | média | média | mudar um marco de alerta nos dois e medir o esforço | perseverar se o motor único segurar |

### Mapa de impacto

Objetivo mensurável no centro, atores que podem ajudar ou bloquear, impacto como mudança de comportamento observável, entregável ligado a impacto nomeado e suposição testável, sem entrega órfã. Fonte: Gojko Adzic, Impact Mapping. Replanejamento registrado quando o impacto for atingido ou a entrega não mover o comportamento.

Objetivo: ciclos de consumo acompanhados até o fechamento dentro dos 80 kWh gratuitos da Tarifa Social, com alerta antes do teto acabar.

| Ator | Impacto (comportamento observável) | Entregável | Suposição testável |
|---|---|---|---|
| família da Tarifa Social | ajusta o consumo antes de estourar os 80 kWh | alertas em marcos com orientação | o alerta chega a tempo de agir |
| quem monta o guardião | abraça o sensor sem cortar fio e confere no simulador | guia de montagem segura | a montagem guiada mede certo |
| CRAS e distribuidora | recebem a família com o resumo do ciclo e a regularização em dia | resumo do ciclo e lembrete de regularização | o resumo ajuda a conversa |
| mantenedor | revisa lei, teto e marcos a cada mudança oficial | fontes com data no painel | o ciclo de revisão é curto |

## Teste de porta falsa e sensibilidade de preço, 29/12/2026

### Teste de porta falsa

Candidata registrada para teste, sem demanda provada: aviso no celular quando o consumo do ciclo cruzar 65 e 75 kWh, antes de estourar os 80 kWh gratuitos. Ponto de entrada escolhido: painel ao vivo, junto aos alertas de 50, 65, 75 e 80 kWh que hoje acendem LED e buzzer no aparelho, pois ali a pessoa sente a falta no fluxo atual; a porta sugere disponibilidade e não afirma existencia. Hipótese registrada antes da exposição: a família quer o aviso onde ela está, e não somente no LED da parede, para desligar aparelho a tempo. Limiar definido antes da exposição: construir somente se, numa janela de 21 dias, os pedidos de aviso forem pelo menos 40 e superarem metade dos cliques registrados, com as três contagens da janela, expostos, cliques e pedidos de aviso, anotadas nesta seção antes da decisão. O clique abre aviso honesto de que ainda não existe e oferece pedido de aviso opcional, sem cobrança por algo inexistente e sem coleta além do pedido. Resultado até 29/12/2026: não executado, e nenhum número de exposição, clique ou pedido aparece como fato. Encerrada a janela, retira-se a porta, construída ou não a funcionalidade, para não virar promessa permanente.

### Sensibilidade de preço de Van Westendorp

Conceito que seria precificado, declarado antes da coleta: kit montado e testado com ESP32 e sensor, pronto para ligar sem montar circuito, com o painel do ciclo configurado. Cobrança pensada em reais por kit, compra única por residência que acompanha os 80 kWh do ciclo. Perfil alvo de quem responde: família do CadÚnico e beneficiário do BPC que querem fechar o ciclo dentro do gratuito, e quem compra o kit para ela. Amostra planejada, declarada como estimativa: estimativa de planejamento: 40 respostas válidas antes de ler qualquer faixa. Perguntas abertas da coleta: a que preço ele seria barato demais, a ponto de duvidar da qualidade; a que preço seria barato; a que preço seria caro; a que preço seria caro demais para considerar. Resposta fora da ordem crescente conta como inválida pelo critério aqui declarado, fica registrada com o motivo e não entra nas curvas. Com as válidas, as curvas acumuladas das quatro respostas delimitam a faixa aceitável entre o ponto de barateza marginal e o ponto de encarecimento marginal; ponto de indiferença e ponto ótimo são somente referência de percepção, nunca prova de demanda. A decisão cruza faixa, custo, margem e teste real de compra antes de publicar preço. Coleta não executada até 29/12/2026; quando rodar, inválidas, curvas, os quatro pontos e a decisão tomada são registrados nesta seção, sem preço ou demanda afirmados antes da prova.

## Escolha, prazo, pontuação, metas e jornada, 02/01/2027

### Análise conjunta de escolha

Decisão que esta análise sustenta: montar o guardião do teto gratuito mantido sem adivinhar o que a família da Tarifa Social e quem a apoia valorizam entre alerta a tempo, orientação do que desligar e montagem sem hardware. Em vez de perguntar atributo por atributo, a pessoa escolhe entre perfis completos combinados, e a troca aceita em cada escolha revela o peso de cada atributo.
Quem escolhe: família do CadÚnico e beneficiário do BPC com gratuidade nos primeiros 80 kWh do mês, e o técnico do CRAS ou da associação que ajuda a família a não estourar o teto. Só entra na amostra quem vive a situação descrita, com triagem registrada junto das respostas.
Atributos e níveis, tirados do produto real e das candidatas registradas neste documento:

- aviso antes do teto: alertas em 50, 65 e 75 kWh com projeção de fechamento; ou só alerta aos 80; ou só leitura do consumo acumulado.
- orientação prática: catálogo de aparelhos com o vilão maior primeiro e a economia de cortar metade do uso; ou só o número de kWh; ou dica genérica de economia.
- forma de acompanhar: painel no celular com simulador sem hardware e ESP32 opcional em casa; ou só com hardware montado; ou só conta de luz no fim do ciclo.
- histórico dos ciclos: ciclos fechados dentro do gratuito, média, sequência e exportação CSV; ou só o ciclo atual; ou nenhum histórico.
- preço do kit e do acompanhamento: menor, intermediário ou maior dentro da faixa que a coleta de sensibilidade de preço indicar, sem valor fechado antes dela.

Proibição declarada antes de montar os perfis: nenhum perfil apresenta a medição como oficial, promete conta zerada ou orienta mexer na rede elétrica da casa, porque quem mede para a fatura é o medidor da distribuidora e segurança elétrica não é moeda de troca. Combinação proibida não entra em perfil nenhum, nem para testar limite.
Tarefa de escolha: em cada tarefa, dois ou três perfis completos lado a lado, mais a opção de não escolher nenhum. Estimativa de planejamento: 10 tarefas por pessoa, ordem dos perfis variando entre pessoas e perfil repetido de conferência no meio, sem aviso.
Hipótese declarada antes da coleta: alerta antes dos 80 com orientação do que desligar pesa mais que precisão de medição, e funcionar sem hardware é obrigação para a família começar hoje. Hipótese é aposta registrada, não resultado.
Amostra alvo: estimativa de planejamento de 20 pessoas válidas do perfil acima, antes de ler qualquer utilidade. Não é contagem de gente já ouvida.
Leitura, só depois da coleta: utilidades parciais por nível e importância relativa de cada atributo, com a incerteza declarada ao lado. Simulação de perfil novo só dentro dos níveis testados, nunca extrapolando nível que ninguém escolheu. A decisão final cruza utilidade e importância com o custo de construir e manter cada nível e com teste real de uso ou de compra, porque escolha declarada em tarefa não é compra.
Registro: análise não executada até 02/01/2027, sem coleta, sem respondente e sem utilidade calculada. Nenhum número de demanda, preferência ou preço é afirmado aqui. Quando a coleta rodar, amostra real, tarefas aplicadas, utilidades parciais, importância relativa, simulações dentro dos níveis testados e a decisão tomada entram nesta seção, e a hipótese acima é conferida contra o resultado.

### Priorização MoSCoW por prazo fixo

Prazo fechado nomeado: 30/04/2027, data limite para regularizar titularidade ou endereço divergente do CadÚnico e do BPC junto à distribuidora sem perder o benefício. A data não se move quando o trabalho aperta; quem cede é o escopo, rebaixando ou cortando requisito pelas categorias abaixo. Nenhuma data de cliente, demanda, usuário, métrica ou preço é afirmada como fato: o marco é do próprio produto e a classificação vale para esse prazo.
Repartição do esforço do prazo, como estimativa de planejamento: Must Have com 55 por cento, no teto de sessenta por cento ou abaixo dele; Should Have com 25 por cento; Could Have com 20 por cento, em torno de vinte por cento como contingência que absorve atraso sem tocar no núcleo. Must Have só entra quando, sem o item, a entrega perde o sentido ou fica ilegal, insegura ou inviável.

#### Must Have, sem o qual a entrega não sai neste prazo

- consumo do ciclo acumulado com projeção de fechamento e orçamento diário para fechar dentro dos 80 kWh: sem projeção, a família só descobre o estouro na conta, que é a dor original.
- alertas em 50, 65, 75 e 80 kWh, no painel e no aparelho, antes de a gratuidade acabar: aviso depois do teto não economiza nada para quem vive de benefício.
- simulador sem hardware com o mesmo motor do firmware, para treinar antes de montar qualquer coisa: família sem ESP32 precisa do guardião hoje, não depois da compra.

#### Should Have, importante e cortável se o prazo apertar

- orientação do que desligar primeiro, do maior vilão ao menor, com a economia estimada: número sem ação vira ansiedade; a lista transforma alerta em decisão.
- aviso da regularização até 30/04/2027 com o caminho gratuito pelo CRAS: perder o benefício por cadastro divergente é pior que estourar um ciclo.

#### Could Have, contingência em torno de vinte por cento do esforço

- histórico de ciclos com média, sequência dentro do gratuito e exportação CSV: mostra a evolução da família e entra com folga no prazo.
- telemetria só na rede de casa, por MQTT ou webhook local: ajuda quem tem ESP32 sem mandar consumo de ninguém para fora.

#### Won't Have this time, exclusão registrada para este prazo

- medição certificada ou contestação automática da fatura da distribuidora: o projeto é guardião do teto, não medidor oficial nem advogado da conta.
- desligamento automático de aparelho da casa pelo sistema: cortar geladeira ou aparelho de saúde por regra automática é risco, não economia.

Item novo que aparecer no meio do prazo entra na fila e não empurra a data: quem cede é o escopo, nunca o prazo nomeado acima. Mudança de categoria só com registro datado nesta seção e motivo escrito, para a exclusão registrada não voltar por conversa informal.

### Pontuação RICE das iniciativas candidatas

Estourar por poucos kWh transforma gratuidade em fatura que compete com comida e remédio. As candidatas foram ordenadas por a família fechar o ciclo dentro dos 80 sem precisar de hardware caro.

Período nomeado: até 30/04/2027. Alcance em famílias acompanhando o ciclo estimadas no cenário de planejamento: número declarado como estimativa de planejamento para comparar candidatas, nunca métrica de usuário, demanda ou receita afirmada como fato, porque não há medição de uso registrada neste documento. Impacto por pessoa na escala fixa de 3 maciço, 2 alto, 1 médio, 0,5 baixo e 0,25 mínimo. Confiança em 100, 80 ou 50 por cento conforme a evidência da estimativa. Esforço total de produto, design e engenharia em pessoas-mês, com mínimo de meio mês. Fórmula refeita em cada linha: pontuação igual a alcance vezes impacto vezes confiança, dividido pelo esforço.

| Iniciativa candidata | Alcance estimado | Impacto | Confiança | Esforço em pessoas-mês | Pontuação RICE |
|---|---|---|---|---|---|
| calendário da leitura da distribuidora com o dia em que o ciclo vira | 700 | 2 | 80 por cento | 0,5 | 2240 |
| resumo do ciclo para levar ao CRAS, com consumo, alertas e regularização pendente | 600 | 1 | 80 por cento | 0,5 | 960 |
| alerta no celular da família quando o ritmo projetar passar dos 80 | 800 | 2 | 50 por cento | 1,5 | 533,3 |
| modo de família grande com orçamento por pessoa e aparelhos compartilhados | 500 | 1 | 80 por cento | 1 | 400 |
| guia de montagem do ESP32 com sensor isolado e conferência de segurança passo a passo | 450 | 1 | 80 por cento | 1,5 | 240 |

Motivo de cada estimativa, na mesma ordem da tabela:

- calendário da leitura da distribuidora com o dia em que o ciclo vira: orçamento diário errado por data de leitura errada estoura o teto no fim.
- resumo do ciclo para levar ao CRAS, com consumo, alertas e regularização pendente: o atendimento presencial decide melhor com o histórico na mão.
- alerta no celular da família quando o ritmo projetar passar dos 80: painel que ninguém abre não avisa; o aviso precisa chegar onde a pessoa está.
- modo de família grande com orçamento por pessoa e aparelhos compartilhados: casa com muita gente estoura por soma de uso pequeno, não por um vilão só.
- guia de montagem do ESP32 com sensor isolado e conferência de segurança passo a passo: hardware montado com medo ou errado abandona o guardião na gaveta.

Ordenação resultante: 1º calendário da leitura da distribuidora com o dia em que o ciclo vira (2240); 2º resumo do ciclo para levar ao CRAS, com consumo, alertas e regularização pendente (960); 3º alerta no celular da família quando o ritmo projetar passar dos 80 (533,3); 4º modo de família grande com orçamento por pessoa e aparelhos compartilhados (400); 5º guia de montagem do ESP32 com sensor isolado e conferência de segurança passo a passo (240). Limiar de corte deste ciclo: pontuação de 300 ou mais entra no próximo ciclo, o que seleciona 4 de 5 candidatas; abaixo do limiar, a iniciativa fica na fila e só sobe com estimativa nova registrada. A ordem não é regra rígida diante de dependência obrigatória ou item indispensável: item fora da ordem exige motivo escrito e datado nesta seção, e a tabela é reavaliada quando qualquer estimativa mudar.

### OKR do ciclo

O rumo do ciclo é a família fechar dentro dos 80 kWh gratuitos e regularizar o cadastro antes de 30/04/2027. Precisão de laboratório sem alerta a tempo reprova o objetivo.

Ciclo declarado: até 30/04/2027, prazo da regularização da Tarifa Social. Objetivo qualitativo: família fecha o ciclo dentro dos 80 kWh gratuitos, sabendo o que desligar, e não perde o benefício por cadastro divergente.
Resultados-chave mensuráveis, cada um com valor de partida verificável no estado atual do produto, meta do ciclo e evidência fácil de conferir. Nenhum cliente, demanda ou métrica de uso é inventado como fato: partida é o que o repositório mostra hoje e meta é compromisso de produto, não promessa a terceiro.

- Resultado-chave 1: marcos de alerta disparados uma vez cada em ciclo simulado que estoura o teto. Partida: alertas em 50, 65, 75 e 80 kWh no painel e no firmware. Meta: 4 de 4 marcos uma vez cada, sem repetição, no simulador e no aparelho. Evidência: registro da simulação com os marcos e os consumos.
- Resultado-chave 2: cenários de aparelhos e dias com projeção conferida contra a conta manual. Partida: simulador com o mesmo motor do firmware e catálogo de aparelhos. Meta: 20 cenários com projeção e orçamento diário conferidos. Evidência: cenários versionados executados nos testes do simulador.
- Resultado-chave 3: envios de consumo para fora da rede de casa durante o uso completo. Partida: telemetria só local, por MQTT ou webhook na rede doméstica. Meta: 0 envios externos na auditoria de rede da versão entregue. Evidência: registro da auditoria amarrado à versão publicada.

Conferência ao longo do ciclo registrada e datada nesta seção, sem transformar a lista em lista de tarefas: resultado-chave descreve resultado, não atividade. Ao fim do ciclo, nota de 0 a 1 por resultado a partir da evidência, com média em torno de 0,6 a 0,7 tratada como sinal de ambição saudável e nota cheia repetida tratada como meta pouco ambiciosa para o ciclo seguinte. A nota nunca avalia pessoa.

### Mapeamento de histórias do usuário (story mapping, A206)

Pessoa da história: mãe beneficiária do Bolsa Família e da Tarifa Social, com a conta de luz competindo com a comida do mês. Começo nomeado: começar o ciclo de leitura sem saber quanto já consumiu. Fim nomeado: fechar dentro dos 80 kWh gratuitos e com o cadastro regularizado. A espinha dorsal abaixo conta os passos na ordem em que a pessoa os vive, da esquerda para a direita, cada passo com frase curta de verbo e não nome de funcionalidade. Os detalhes pendurados em cada passo vão de cima para baixo, do indispensável ao refinamento, e os cortes horizontais formam fatias de entrega que atravessam a jornada inteira em vez de entregar uma parte perfeita com o resto faltando.

1. Ver quanto já foi no ciclo:
   - abrir o painel ou o simulador sem hardware.
   - comparar o acumulado com o orçamento diário.
2. Receber o aviso a tempo:
   - ouvir o alerta de 50, depois o de 65 e o de 75.
   - ver a projeção de fechamento passar do teto.
3. Decidir o que desligar:
   - abrir a lista do maior vilão ao menor.
   - cortar metade do uso do aparelho certo.
4. Segurar até a leitura:
   - acompanhar o ritmo diário até o ciclo virar.
   - fechar dentro do gratuito e ver a sequência.
5. Proteger o benefício:
   - conferir titularidade e endereço do cadastro.
   - regularizar pelo CRAS antes de 30/04/2027.

Cortes de entrega, do esqueleto que anda ao refinamento:
- Esqueleto que anda: ver o acumulado, receber o alerta antes dos 80 e saber o que desligar, tudo no simulador.
- Fatia seguinte: histórico de ciclos, orçamento diário fino e resumo para o CRAS.
- Fatia posterior: ESP32 em casa com alerta no celular e telemetria só na rede doméstica.

Lacuna nomeada no mapa: o aviso ainda mora no painel e no aparelho; sem alerta no celular, a família pode passar dias sem olhar o consumo. Lacuna escrita é trabalho visível na fila, nunca passo escondido da jornada. Quando um passo mudar de lugar ou uma fatia for cortada, o mapa é atualizado nesta seção com data e motivo, e a fatia entregue continua atravessando a história do começo ao fim.
