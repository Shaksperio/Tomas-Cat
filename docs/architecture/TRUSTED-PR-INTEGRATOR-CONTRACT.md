# Contrato do integrador confiável de PRs

**Estado:** especificação técnica; não implementado nem habilitado.  
**Escopo:** integração de PRs comuns e não sensíveis em `main`.  
**Regra de segurança:** qualquer evidência ausente, ambígua, incompleta ou inconsistente resulta em `BLOCKED`.

## 1. Separação de confiança

O integrador deve ser iniciado por evento confiável (por exemplo, `workflow_run` concluído ou despacho administrativo) e executar exclusivamente o código de workflow/script presente em `main`. Nunca fazer checkout da branch da PR nem executar scripts, testes, actions locais, hooks, binários ou artefatos produzidos pela PR em um job que possua credencial de escrita.

O conteúdo da PR é dado não confiável. Buscar metadados, diffs, árvores e checks por API autenticada somente com leitura. A etapa de merge deve ser separada, curta, sem executar código do candidato, e receber apenas identificadores previamente validados: número da PR, SHA do HEAD, SHA da base, decisão assinada/registrada e conjunto de checks aprovados.

## 2. Máquina de estados

`DISCOVERED → SNAPSHOT → CLASSIFIED → EVIDENCE_VERIFIED → READY_TO_MERGE → MERGED → DEPLOYED → HEALTHY`

Estados terminais de bloqueio: `BLOCKED_HUMAN`, `BLOCKED_CONFIG`, `BLOCKED_CHECKS`, `BLOCKED_INTEGRITY`, `BLOCKED_MERGE`, `BLOCKED_DEPLOY`, `BLOCKED_HEALTH`.

Nenhuma transição pode saltar etapas. Um novo SHA do HEAD, novo SHA da base, mudança de diff, alteração de labels relevantes ou mudança nas proteções invalida o snapshot e reinicia a avaliação desde `SNAPSHOT`. Falha de API, rate limit sem retry seguro, paginação incompleta ou timeout nunca significa aprovação.

## 3. Snapshot imutável da PR

Obter diretamente da API do GitHub e registrar:
- repositório, PR, autor, branch de origem, branch-base e estado;
- HEAD SHA e base SHA completos;
- draft/ready, mergeable/merge state e labels;
- lista paginada completa de arquivos e respectivos status, filename, previous_filename, additions, deletions e patch quando disponível;
- checks/check-runs e status contexts associados ao HEAD SHA;
- conversas de review e threads obrigatórias;
- regras efetivas de branch protection/ruleset e requisitos de merge.

A coleta de arquivos deve seguir todas as páginas e validar consistência com o total informado. Se o patch for truncado ou a API não fornecer conteúdo suficiente para classificar o diff, buscar os blobs/trees Git pelos SHAs. Não inferir arquivos ausentes a partir de patch parcial.

## 4. Integridade da árvore Git

Comparar a árvore da base com a árvore do HEAD usando Git Trees API com recursão e verificar se a resposta não está truncada. Para cada entrada alterada, considerar:
- caminho antigo e novo de renames;
- modo Git e tipo de objeto;
- symlink (modo `120000`);
- submódulo/gitlink (modo `160000`);
- arquivo regular, executável e blobs;
- adições, modificações, exclusões, cópias e renames;
- alterações em workflows, actions referenciadas, scripts de build, dependências e lockfiles.

Bloquear symlink, submódulo, rename ambíguo, caminho duplicado após normalização, path traversal, arquivo binário não classificado, diff truncado, mudança de modo não autorizada e qualquer diferença de árvore que não possa ser explicada pela lista de arquivos da PR. A classificação inclui os dois lados de cada rename. Não confiar apenas em `filename`, extensões, labels ou contagem de linhas.

## 5. Classificação de risco fail-closed

A classificação deve ocorrer em código confiável de `main`, com allowlist explícita e versionada. Por padrão, tudo é sensível. Só classificar como comum quando **todos** os caminhos, operações, modos e impactos estiverem cobertos por regras positivas específicas.

Sempre sensível: autenticação/autorização, identidade, sessões, segredos, tokens, persistência e saves, dados pessoais, pagamentos, dependências/runtime/infraestrutura, workflows/actions, scripts de release, permissões, branch protection/rulesets, deploy, configuração de segurança, Human Gate, classificador, allowlist, integrador e qualquer alteração de política. PR mista é sensível por inteiro. Mudança em arquivo permitido que afete importações/execução de arquivo sensível também deve bloquear; a lista de caminhos isolada não substitui análise de impacto.

## 6. Checks vinculados ao SHA exato

Consultar check-runs e commit statuses para o HEAD SHA obtido no snapshot. Para cada check obrigatório, exigir:
- SHA do check igual ao HEAD SHA;
- nome/contexto exato em allowlist;
- status completed e conclusão success;
- origem GitHub Actions/app esperada;
- ausência de check obrigatório duplicado ou contraditório;
- todas as páginas coletadas.

Nenhum check ausente, pending, queued, in_progress, neutral, cancelled, timed_out, action_required, stale ou skipped é sucesso. Skipped só pode ser aceito para um job explicitamente condicional, com razão e condição verificadas pelo workflow confiável. A entrada pura da policy exige `skipAuthorized: true`; esse booleano só pode ser preenchido pelo coletor confiável após validar evento, condição e motivo. O valor vindo de payload não confiável ou fornecido pelo agente nunca é aceito. O conjunto mínimo previsto é testes, lint/TypeScript, build e verificações de segurança/dependências. A policy não deve aceitar apenas um check genérico `build` até que o workflow prove e teste que ele agrega todas essas etapas.

Checks executados em SHA anterior nunca são reutilizados. Recoletar os checks imediatamente antes do merge.

## 7. Proteções e threads

Consultar a configuração efetiva aplicável à branch-base, incluindo rulesets organizacionais e do repositório, branch protection clássica, required status checks, required deployments, restrições de push/merge, linear history, signed commits e resolução de conversas. Se API não permitir determinar a regra efetiva, bloquear como `BLOCKED_CONFIG`.

Exigir zero conflito, merge state limpo, todas as threads obrigatórias resolvidas e checks/proteções satisfeitos. Não criar review, não aprovar, não usar bypass e não alterar regras. Se review humano for exigido para PR comum, parar e solicitar ajuste administrativo humano.

## 8. Revalidação e merge condicionado

Imediatamente antes do merge, refazer snapshot mínimo e confirmar:
- HEAD SHA permanece idêntico;
- base SHA e diff permanecem idênticos;
- classificação continua comum;
- checks do HEAD seguem verdes;
- threads e proteções continuam satisfeitas;
- PR permanece aberta e não draft.

Solicitar merge com método permitido e `expected_head_sha` exatamente igual ao SHA validado. Nunca forçar, atualizar branch automaticamente, contornar proteção ou fazer merge se a API não oferecer precondição segura. Se houver corrida ou rejeição, interromper e recomeçar a avaliação; não repetir cegamente.

## 9. Deploy e health check

Após confirmação do merge, observar o workflow de Pages disparado pelo merge SHA. Exigir workflow correto, sucesso de todos os jobs relevantes, deployment concluído e health check pós-deploy aprovado para URLs/rotas configuradas (incluindo a rota `/cowila-lab`). Validar que o deployment corresponde ao merge SHA e não a execução anterior. Se deploy ou health check falhar, pausar a fila, registrar evidências e não marcar tarefa concluída.

## 10. Credenciais e auditoria

Separar credenciais:
- leitor: somente leitura de PRs, commits, árvores, checks, workflows e regras;
- integrador: permissão mínima para merge, disponível apenas no job final confiável;
- deploy: usar o mecanismo já existente de Pages, sem expor segredo ao conteúdo da PR.

Nunca expor tokens em logs, outputs, artifacts ou comentários. Não usar PAT pessoal amplo se GitHub App/token de instalação com permissões mínimas for viável. Restringir concorrência por repositório/base e impedir replay de decisão. Registrar PR, autor, HEAD/base SHA, árvore/diff digest, versão do classificador, evidências dos checks, regras consultadas, decisão, identidade do job, merge SHA, run de deploy e resultado do health check. A auditoria deve ser append-only ou protegida contra alteração pelo agente que propõe PRs.

## 11. Testes obrigatórios antes de qualquer ativação

Testes unitários e de integração devem provar bloqueio para: SHA alterado entre validação e merge; check antigo; check ausente/falhado/pulado; paginação incompleta; diff truncado; rename para caminho sensível; exclusão de teste; symlink; submódulo; modo executável alterado; path traversal; PR de fork; PR draft; autor não autorizado; branch/base incorreta; conversa não resolvida; proteção desconhecida; conflito; mudança de ruleset durante execução; API indisponível; duplicidade/replay de evento; PR sensível mista; corrida de duas PRs.

Teste positivo deve usar PR sintética comum sem código executável não confiável, em repositório/ambiente de teste ou modo dry-run. Primeiro ciclo em produção deve operar em `audit-only`; depois dry-run com evidências; só após revisão específica e aprovação administrativa de permissões poderá habilitar merge. Deploy automático e health check devem ser validados separadamente.

## 12. Critérios de aceite

- [ ] Implementação em workflow confiável de `main`, nunca no código da PR.
- [ ] API snapshot completo e paginação validada.
- [ ] Árvore Git comparada e modos/renames/symlinks/submódulos tratados.
- [ ] Classificador fail-closed e PR mista sensível.
- [ ] Checks exigidos e vinculados ao HEAD SHA exato.
- [ ] Proteções efetivas e threads verificadas.
- [ ] Revalidação imediatamente antes do merge com SHA esperado.
- [ ] Sem bypass, sem review fictício e sem execução de PR com token de escrita.
- [ ] Testes adversariais e concorrência aprovados.
- [ ] Audit-only e dry-run demonstrados.
- [ ] Permissões mínimas aprovadas administrativamente.
- [ ] Deploy e health check vinculados ao merge SHA aprovados.

**Este documento é contrato de implementação, não autorização para ativar o integrador, conceder credenciais, alterar rulesets ou realizar merges.**


## Implementação isolada atual (não operacional)

Foi adicionada a biblioteca pura `scripts/agent-gate/snapshot-evidence.ts` e sua suíte de testes. Ela valida continuidade/contagem/indicadores de paginação, árvores recursivas não truncadas, correspondência entre alterações da API e diferenças das árvores, caminhos seguros e modos Git permitidos. Symlinks, gitlinks/submódulos e arquivos executáveis são bloqueados. A biblioteca não faz chamadas de rede, não coleta dados sozinha, não autentica, não classifica risco completo e não executa merge.

O teste está incluído automaticamente pelo padrão existente `scripts/agent-gate/*.test.ts` no script `npm test`. O coletor real ainda precisa buscar todas as páginas e árvores por API, converter respostas em evidências tipadas e chamar estes validadores. Até isso existir e passar testes ponta a ponta, `skipAuthorized` não pode ser tratado como prova produzida em produção.


### Refinamentos da validação da árvore

A API Git Trees recursiva também inclui entradas de diretório (`040000/tree`); o comparador agora exclui essas entradas estruturais e compara apenas objetos folha, evitando falso positivo quando o SHA de uma pasta muda por alteração de um filho. Caminhos como `.github/...` são sintaticamente válidos e permanecem sujeitos à classificação de risco separada; traversal, caminhos absolutos, separadores invertidos, segmentos vazios e byte NUL são rejeitados. A validação também confere compatibilidade básica entre status `added`, `removed` e `modified` e presença nas árvores.
