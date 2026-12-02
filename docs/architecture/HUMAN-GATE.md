# Human Gate — governança de aprovação e publicação

**Status:** política aprovada pelo autor; implementação técnica e validação operacional pendentes.  
**Repositório:** `Shaksperio/Tomas-Cat`  
**Última decisão do autor:** 2026-12-02

## 1. Regra central

A autonomia do agente autoriza executar tarefas dentro do escopo permitido, mas não concede aprovação automática. Criar uma branch ou PR não significa que a tarefa foi aprovada ou concluída.

O Human Gate separa duas classes:

- **Mudanças comuns e não sensíveis:** podem seguir para merge, deploy e publicação automáticos quando todos os critérios objetivos deste documento forem satisfeitos.
- **Mudanças sensíveis ou de segurança:** ficam bloqueadas para decisão humana explícita. Não podem ser integradas, publicadas ou marcadas como concluídas pelo fluxo automático.

Não haverá revisão humana rotineira de cada PR comum.

## 2. Critérios cumulativos para liberação automática

Uma PR só é elegível quando **todos** os itens abaixo forem verdadeiros:

1. Está aberta, pronta para revisão (não draft), destinada à branch-base autorizada e originada de branch/autoria permitidas.
2. O diff completo foi inspecionado, incluindo arquivos adicionados, modificados, removidos, renomeados, destinos de renomeação, submódulos e alterações indiretas.
3. Todos os arquivos pertencem à allowlist de caminhos comuns autorizados; não há caminho sensível, reservado, inesperado ou não classificado.
4. Testes, lint/TypeScript, build, verificações de segurança e todos os checks obrigatórios terminaram com **success** no SHA atual exato da PR.
5. Nenhum check está ausente, pendente, em execução, cancelado, ignorado sem autorização explícita ou associado a SHA anterior.
6. Não há conflito, bloqueio de merge, conversa de revisão obrigatória não resolvida ou outra regra de proteção pendente.
7. A proteção da branch está ativa e mantém os checks obrigatórios; o integrador não usa bypass, não desativa proteções e não falsifica aprovações.
8. A identidade do agente, o token, a origem da PR e a integridade do processo foram validados por código confiável da branch padrão.
9. O SHA validado continua sendo o SHA que o GitHub vai integrar. Se o HEAD mudar, toda a validação deve ser repetida.

Se qualquer item não puder ser comprovado, o resultado é **BLOQUEADO**, nunca aprovado por suposição.

## 3. O que exige Human Gate

As categorias abaixo são sensíveis e não recebem merge/deploy automáticos:

- autenticação, identidade, sessões, contas, autorização, permissões e controle de acesso;
- secrets, tokens, credenciais, chaves, variáveis protegidas e rotação de chaves;
- workflows de CI/CD, integrador, scripts de release, publicação, permissões de Actions e tokens usados pela automação;
- branch protection, rulesets, exigências de review, configurações administrativas e políticas de segurança;
- persistência autoritativa, migrações, exclusão/alteração irreversível de dados ou saves;
- privacidade, exportação de dados, pagamentos e informações pessoais;
- dependências/runtime/infraestrutura com impacto relevante na cadeia de fornecimento ou na superfície de ataque;
- alterações no próprio Human Gate, allowlists, classificadores, exceções, auditoria ou regras que autorizem o agente a integrar suas próprias alterações;
- qualquer alteração cujo risco ou classificação seja incerto.

Uma PR que misture conteúdo comum e sensível é classificada como **sensível por inteiro**. O agente não pode dividir artificialmente o diff para contornar o gate.

### Decisão humana

Quando o Human Gate for acionado, deve apresentar ao administrador:

- PR, branch-base, autor e SHA;
- lista integral dos arquivos e operações do diff;
- categoria sensível identificada e motivo;
- resultados de todos os testes e checks;
- proteção do GitHub que bloqueou a integração;
- ação humana necessária e impacto esperado.

A aprovação deve ser explícita, vinculada à PR e ao SHA/diff analisado. Se o diff mudar, a decisão expira e a classificação e os testes devem ser refeitos. Aprovar uma PR sensível não significa que o agente pode alterar outras áreas sensíveis no futuro.

## 4. Proteções do GitHub que exigem intervenção humana

Se uma regra da branch exigir aprovação humana para uma PR comum, o integrador deve parar e sinalizar **CONFIGURAÇÃO ADMINISTRATIVA NECESSÁRIA**.

O administrador deve ajustar a proteção de forma humana para permitir integração automática de PRs comuns sem review individual, mantendo:

- checks obrigatórios;
- bloqueio de force-push e exclusão da branch padrão;
- restrições de quem pode fazer push/merge;
- proteção contra bypass não autorizado;
- controles adequados para mudanças sensíveis.

A política de aprovação humana para mudanças sensíveis deve permanecer no Human Gate. Não se deve remover todas as proteções nem criar aprovação fictícia para liberar automação.

Se a configuração administrativa não puder separar os dois fluxos com segurança, a integração permanece bloqueada até que exista uma configuração segura.

## 5. Integração, deploy e conclusão

Após todos os critérios automáticos passarem para uma PR comum:

1. O integrador confiável, executado a partir da branch padrão, solicita o merge sem executar código da PR com token de escrita.
2. O merge é condicionado ao SHA validado e às regras do GitHub.
3. O merge em `main` aciona o workflow de deploy do GitHub Pages.
4. O workflow de publicação e o health check pós-deploy devem terminar com sucesso.
5. A tarefa só então é marcada como **concluída**, registrando PR, SHA testado, merge SHA, checks, execução de deploy e resultado do health check.

Se merge, deploy ou health check falhar, a tarefa permanece em andamento/bloqueada e a fila automática é pausada para diagnóstico.

## 6. Estados do Human Gate

- **APTO PARA AUTOMAÇÃO:** mudança comum classificada, todos os checks verdes e proteções satisfeitas.
- **AGUARDANDO CHECKS:** testes ou verificações ainda não terminaram.
- **BLOQUEADO — HUMANO:** mudança sensível ou aprovação humana exigida por regra válida.
- **BLOQUEADO — CONFIGURAÇÃO:** proteção/configuração administrativa impede o fluxo desejado.
- **BLOQUEADO — FALHA:** teste, segurança, merge, deploy ou health check falhou.
- **CONCLUÍDO:** merge e publicação foram confirmados; health check aplicável passou.

## 7. Segurança do integrador

- O executor que cria PRs não pode conceder a si próprio autorização de merge.
- O integrador deve executar código confiável da branch padrão, sem checkout/execução de conteúdo da PR em job com escrita.
- Usar permissões mínimas, tokens separados e proteção contra reutilização indevida.
- A classificação de risco deve ser fail-closed: caminho desconhecido, rename ambíguo, diff incompleto ou falha do classificador bloqueia.
- O agente não pode alterar sua própria allowlist, Human Gate, proteção da branch ou credenciais.
- O rótulo `agent-pr` é metadado, não autorização.
- Nunca usar bypass de branch protection, aprovações simuladas ou merge com checks pendentes.
- Registrar cada decisão e sua evidência para auditoria.

## 8. Estado de implementação

Este documento formaliza as regras aprovadas pelo autor; não comprova que o integrador automático já exista ou esteja ativo. Antes de habilitar publicação automática, ainda é necessário implementar e testar o classificador de risco, o integrador confiável, a verificação de checks no SHA exato, a integração condicionada, o deploy e o health check.

A configuração `allow_auto_merge` do repositório também precisa estar habilitada pelo administrador se o fluxo usar o auto-merge nativo. A proteção de `main` precisa ser consultada e ajustada manualmente quando exigir review humano para PRs comuns. Nenhuma dessas configurações deve ser presumida ou alterada pelo agente sem permissão administrativa explícita.
