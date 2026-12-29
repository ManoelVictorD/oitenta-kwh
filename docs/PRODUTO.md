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
