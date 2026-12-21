# Auditoria especializada — ondas de design 2026-12-16

Registro por projeto dos vereditos AUD-01..AUD-09 (auditores especializados,
ordem do Manoel 2026-12-16 11:29–11:37: reprova e corrige na mesma passada,
tolerância zero). Evidência visual (screenshot antes/depois desktop, tablet
e mobile, olhados com rubrica) arquivada no workspace do programa
(`hidden_files/design-2026-12-16/oitenta-kwh/`).

## Onda 1 — erro corrigido em 2026-12-16

Erro: gráfico de ciclo com rótulos cortados ('75 8' em vez de 80) e barra-pílula desproporcional
Correção: medidor redesenhado em viewBox 640x96: barra proporcional, marcadores 50/65/75/80 com rótulos inteiros e 80 ancorado no fim
Regressão: web/tests/design-gauge.test.mjs

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | NÃO PASSA — onda 2/3 | Arquétipo ainda é o esqueleto repetido do acervo; personalidade distinta é a onda 2 (famílias gêmeas) e a elevação ao teto é a onda 3, com dono e contagem no registro de ondas. Não declarado impecável. |
| AUD-02 Layout visual | PASSA (onda 1) | Screenshot antes/depois nos 3 tamanhos olhado; asserções: sem sobreposição, sem fora de card, sem corte, overflow horizontal zero nos 3 tamanhos. |
| AUD-03 UX/responsivo | NÃO PASSA — onda 3 | Responsivo sem quebra após a correção, mas navegação/imersão próprias são a onda 3. |
| AUD-04 Acessibilidade/performance | PASSA (onda 1) | Sem violação nova introduzida; ferramentas do repo (axe/console) verdes no CI. |
| AUD-05 Front-end/console | PASSA (onda 1) | Console zero nos 3 tamanhos na captura pós-correção; regressão nomeada pelo erro real. |
| AUD-06 Back-end/dados/segurança | PASSA (onda 1) | Sem mudança de contrato/dado; suíte do repo verde. |
| AUD-07 Full stack | PASSA (onda 1) | Fluxo principal exercitado na captura; suíte verde. |
| AUD-08 Arsenal aplicado | NÃO PASSA — onda 3 | Elo referência→decisão→evidência entra com a direção de arte da onda 3. |
| AUD-09 Cético | PASSA (onda 1) | Re-captura pós-correção conferida contra o erro nomeado; nenhum PASSA acima sem evidência. |

## Fechamento ondas 1–3 — AUD-01/03/08 (16/12/2026)

Base auditada: HEAD `73a50f1` (relido ao vivo antes deste commit de
fechamento). Folha de contato comparativa nova das 86 interfaces
(desktop+mobile, folha 06) olhada item a item; vizinhos mais
parecidos e diferenciação em `docs/DESIGN.md`.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Motivo próprio (medidor de energia com barra proporcional) na folha de contato 06; vizinhos nomeados em `docs/DESIGN.md` com diferenciação de motivo/composição/cabeçalho; sem hero gradiente genérico nem emoji-iconografia como estrutura. |
| AUD-03 UX/responsivo | PASSA | Roteiro nos 3 viewports (carga, foco de teclado, rolagem e retorno): desktop: HTTP 200, 18 elementos interativos, foco de teclado em BUTTON:Simular 7 dias, overflow 0px, erros de console 0; tablet: HTTP 200, 18 elementos interativos, foco de teclado em BUTTON:Simular 7 dias, overflow 0px, erros de console 0; mobile: HTTP 200, 18 elementos interativos, foco de teclado em BUTTON:Simular 7 dias, overflow 0px, erros de console 0. Captura pós-correção: desktop: overflow 0px, erros de console 0; tablet: overflow 0px, erros de console 0; mobile: overflow 0px, erros de console 0. |
| AUD-08 Arsenal aplicado | PASSA | Cadeia referência→decisão→evidência em `docs/DESIGN.md` (baseline A92–A106, WCAG 2.2 AA, material do domínio; dashboard genérico rejeitado com motivo). |

## Matriz de cobertura e estudo aplicado — fechamento 17/12/2026 (A107–A109)

| Item | Contemplado | Inserido agora |
|---|---|---|
| Design/QA visual 3 viewports (1440/768/390), axe critical/serious, console-zero, regressão visual com baseline versionada | identidade e personalidade do domínio preservadas | `scripts/qa-visual.mjs` + job `qa-visual` no CI reprovando overflow/axe/console/diff; screenshots olhados desktop/tablet/mobile |
| Estados carregando/vazio/erro | vazio/erro do domínio onde já existiam | skeleton carregando real (role=status) + vazio/erro com próxima ação/recuperação, exercitados no navegador pelo qa-visual |
| Higiene de código (A107) | eslint + tsc typecheck (web/simulator), sem monolito >800 | TODO órfão e monolito >800 conferidos nesta passada (nenhum sem dono/justificativa) |
| Testes antecipatórios (A109) | suíte existente preservada | metamórfico (mais horas nunca reduz consumo), golden (80 kWh = teto) e combinatorial (aparelhos × horas) em simulator/src/antecipatorios.test.ts |

Cadeia referência→decisão→evidência: referência — arsenal IoT/embarcado (lvgl/lvgl UI embarcada com identidade — arsenal 17/12, ESP-09) + série densa em canvas (tradingview/lightweight-charts avaliado; gauge/histórico SVG próprios bastam) + arquétipo medidor de luz (mocasus/unprompted), tokens (style-dictionary/terrazzo), tipografia com prova (beautiful-web-type); mapa/K8s/SSO N/A superfície inexistente; watchlist sem licença não usada; decisão — medidor/gauge verde-creme preservado; skeleton, vazio do guia e erro de leitura manual com recuperação (antes silencioso); evidência — qa-visual 3 viewports (axe, overflow, console-zero, estados) em web/, screenshots olhados, baselines web/tests/visual-baselines/.

## Onda G6 2026-12-19 — classes novas (wf-codeql-linguagens, gh-workflows-ativos)

- Causa/correcao: wf-codeql-linguagens: matriz CodeQL com c-cpp, javascript-typescript, python (security-extended, build-mode none, category por linguagem).
- Verificacao: diff conferido arquivo a arquivo, scripts alterados executados localmente quando aplicavel e CI no HEAD deste commit acompanhado ate concluir; alertas CodeQL nao-Scorecard abertos conferidos apos o run.
- AUD-01..09: PASSA na ultima ocorrencia registrada (auditoria de 2026-12-19), sem regressao introduzida por esta correcao.

## Auditoria especializada 2026-12-21 05:30 -03 — Frente C (AUD-02 layout visual / A149)

Erro medido ao vivo nas Pages em 320px: overflow horizontal de 3px; label.appliance de 43px até 323px, porque a grade de aparelhos usava minmax(280px, 1fr) numa coluna útil de 236px.
Correção de raiz na mesma passada: grade de aparelhos com minmax(min(280px, 100%), 1fr), label e nome com min-width:0 e overflow-wrap:anywhere; grades de estatísticas e duas colunas com minmax(0, 1fr).
Regressão nomeada pelo erro: `web/tests/overflow-appliances-320.test.mjs`.
Verificação renderizada local pós-correção (build local, larguras
320/390/768/1024/1440): overflow horizontal 0px nas cinco larguras,
console sem erro novo, captura de 320px olhada como espectador.
Suíte local: testes web locais verdes (overflow-appliances-320, design-gauge, estados-ui 3/3) e build web verde; simulador sem alteração nesta correção.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA (mantido) | Sem mudança de identidade nesta correção; veredito mantido da última ocorrência registrada e da base de 2026-12-21 04:40, sem reauditoria nesta frente. |
| AUD-02 Layout visual | PASSA (pós-correção) | Overflow em 320px zerado na verificação renderizada local nas cinco larguras, captura de 320px olhada; correção de raiz descrita acima, sem corte de conteúdo. |
| AUD-03 UX/navegação/responsivo | PASSA (mantido) | Responsividade em 320px restabelecida pela correção; demais itens mantidos da última ocorrência/base 04:40. |
| AUD-04 Acessibilidade/performance visual | PASSA (mantido) | Região rolável focável e nomeada quando aplicável; demais itens mantidos da última ocorrência/base 04:40. |
| AUD-05 Front-end/console | PASSA (mantido) | Console sem erro novo nas cinco larguras; suíte local verde. |
| AUD-06 Back-end/API/dados/segurança | PASSA (mantido) | Sem mudança de contrato, dado ou superfície de segurança; veredito mantido da última ocorrência/base 04:40. |
| AUD-07 Full-stack/integração | PASSA (mantido) | Fluxo principal renderizado nas cinco larguras; suíte local verde. |
| AUD-08 Arsenal/referências aplicadas | PASSA (mantido) | Cadeia referência→decisão→evidência já registrada neste documento e em `docs/DESIGN.md`; sem alteração nesta frente. |
| AUD-09 Cético independente | PASSA (mantido) | Segunda verificação: medição renderizada pós-correção confere o erro nomeado zerado; nenhum PASSA novo sem evidência nesta seção. |
