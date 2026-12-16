# Resposta a incidente — oitenta-kwh

Projeto sem back-end e sem dado pessoal: o incidente típico é segredo
vazado, dependência comprometida, site fora do ar ou leitura errada do
aparelho induzindo a família a erro. Este plano é exercitado na auditoria
recorrente do programa (A64).

## 1. Segredo vazado (Wi-Fi/MQTT em commit, log ou issue)

1. Rotacionar a credencial na origem (roteador/broker) — não basta apagar.
2. Remover do histórico se entrou em commit; Gitleaks/TruffleHog confirmam.
3. Registrar o ocorrido e a rotação; verificar `secrets.h` fora do git.

## 2. Dependência comprometida

1. Congelar: não atualizar nada até identificar a versão afetada.
2. Conferir lockfiles contra a versão maliciosa; Dependabot/Socket alertam.
3. Atualizar para versão limpa (respeitando cooldown salvo correção de
   segurança), CI verde completo, republicar Pages.

## 3. Site fora do ar / conteúdo adulterado

1. Workflow de uptime abre issue; conferir run do Pages e último commit.
2. Se adulterado: reverter para o último commit íntegro conhecido,
   republicar, revisar permissões e tokens da conta.
3. Canário A49 (quando plantado) alerta sondagem no repositório.

## 4. Aparelho marcando errado

1. Conferir calibração (`kAmpsPerCount`), tensão configurada (127/220) e
   posição da abraçadeira (um fio só, nunca fase+neutro juntos).
2. Corrigir o acumulado pela leitura manual do medidor.
3. Reforçar à família: medição indicativa; a conta segue o medidor oficial.

## Contato

victorduarterabelo@gmail.com · Private Vulnerability Reporting do GitHub.
