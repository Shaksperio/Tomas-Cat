# Política de autonomia e publicação contínua — Tomas Vagabundo

## Objetivo

Cowila e os agentes autorizados devem executar o roteiro continuamente, sem exigir uma solicitação humana para cada ciclo. A autonomia de execução não equivale a aprovação: cada alteração entra por uma PR isolada e só pode ser integrada quando as evidências e as regras do próprio GitHub autorizarem.

## Fluxo operacional desejado

1. Cowila/agente consulta `AGENTS.md`, `docs/TASK-BOARD.md`, o roteiro e o estado atual do código.
2. Seleciona uma única tarefa pendente, segura e não reservada; cria branch isolada e implementa a alteração.
3. Abre uma PR com resumo, escopo, tarefa relacionada e evidências esperadas. **Criar a PR não conclui a tarefa nem aprova a alteração.**
4. GitHub Actions executa os testes, TypeScript, build, verificações de segurança e todos os checks obrigatórios no SHA exato da PR.
5. Um integrador confiável, executado a partir da branch padrão e sem executar código fornecido pela PR, valida identidade/autoria permitida, origem, escopo, caminhos, SHA, checks, aprovações e estado de merge.
6. Se todos os checks obrigatórios estiverem verdes e todas as regras de proteção/revisão aplicáveis estiverem satisfeitas, o GitHub pode concluir o merge automático (preferencialmente via auto-merge nativo, com proteção de branch ativa). O integrador nunca ignora nem reduz uma regra do repositório.
7. O merge em `main` aciona o workflow de deploy do GitHub Pages. A publicação só é considerada concluída depois de o workflow de deploy e a verificação pós-deploy terminarem com sucesso.
8. Só então a tarefa pode ser marcada como **concluída**, registrando PR, SHA validado, merge SHA, checks e resultado do deploy. O próximo ciclo pode selecionar a próxima tarefa.

## Estados obrigatórios da tarefa

- **Pendente:** ainda não iniciada.
- **Em andamento:** execução iniciada, PR aberta ou validação/revisão ainda pendente.
- **Pausada/bloqueada:** falha, conflito, aprovação exigida, check pendente, ausência de evidência ou condição externa.
- **Concluída:** PR integrada com sucesso após todos os checks e regras aplicáveis passarem; deploy/publicação e health check também concluídos quando a tarefa exigir publicação.

Abrir uma PR, receber um comentário positivo, iniciar CI ou obter apenas parte dos checks verdes nunca é suficiente para marcar uma tarefa como concluída.

## Classes de risco

### Candidatas à integração automática, sempre via PR

- Conteúdo original: missões, diálogos, itens, construções, NPCs, biomas e cenários.
- Sistemas isolados de jogo e extensões de módulos existentes.
- Correções, testes, desempenho e balanceamento dentro dos limites declarados.
- Documentação técnica que não altere políticas, permissões ou arquivos reservados.

A integração automática só é elegível quando a PR satisfaz todos os controles do repositório. O rótulo `agent-pr` é apenas metadado, nunca autorização.

### Fora do escopo de autonomia automática

- Autenticação, identidade, contas, regras de acesso e permissões.
- Segredos, tokens, variáveis protegidas e credenciais.
- Dados persistentes, migrações, exclusão de saves e alterações irreversíveis.
- Dependências, workflows, scripts de integração, branch protection, permissões GitHub e infraestrutura.
- Pagamentos, privacidade, exportação de dados e mudanças nas próprias regras de governança.

O agente não deve abrir PRs rotineiras para esses caminhos esperando aprovação manual. Deve bloquear a execução, registrar o impedimento e continuar para outra tarefa segura. Alterações nesses domínios exigem uma autorização específica do autor para ampliar o escopo automatizado; essa autorização não equivale a revisão manual de cada PR.

## Requisitos de segurança do integrador

- Executar somente código confiável da branch padrão; nunca fazer checkout nem executar código da PR em job com permissão de escrita.
- Usar permissões mínimas e token de curta duração; separar token de criação de PR do token de integração quando possível.
- Exigir allowlist explícita de autores/agentes; fork, autor desconhecido ou branch inesperada falha fechada.
- Confirmar que a PR está aberta, não é draft, tem base permitida e que o SHA atual é exatamente o SHA validado.
- Exigir todos os checks obrigatórios em `success`; falha, cancelamento, skip não autorizado, ausência, execução incompleta ou pendência bloqueiam.
- Não exigir aprovação humana por PR para o fluxo normal de conteúdo e código dentro do escopo permitido. Se uma regra de branch protection exigir review humano, o integrador deve detectar o bloqueio e parar; a configuração deve ser ajustada pelo administrador antes de ativar a publicação sem revisão manual. Nunca simular ou falsificar aprovação.
- Verificar caminhos de origem e destino, renomeações, exclusões, volume, concorrência, limites diários e arquivos reservados.
- Consultar a elegibilidade de merge do próprio GitHub imediatamente antes da integração; usar auto-merge nativo ou operação condicionada ao SHA esperado. Nunca desativar proteção de branch, dispensar review ou contornar regras.
- Não habilitar auto-merge em repositório/branch sem proteção suficiente e checks obrigatórios configurados. Nessa situação, bloquear e solicitar configuração/revisão humana.
- Registrar decisão, autor, SHA, arquivos, checks, aprovações, política, merge SHA, workflow de deploy e health check.
- Não permitir que o agente altere o próprio integrador, allowlists, permissões, proteções ou políticas que governam sua autorização.
- Qualquer outra PR de agente aberta bloqueia a criação de nova proposta até ser integrada ou encerrada, evitando duplicação e sobreposição.
- Falha de CI, merge, deploy ou health check mantém a tarefa não concluída e congela a fila automática até diagnóstico seguro.

## Recuperação

- Não presumir rollback transacional do GitHub Pages.
- Preservar o último commit conhecido como estável e o artefato publicado.
- Falha de deploy ou health check deve congelar novas integrações e abrir incidente.
- Reversão deve ocorrer por novo commit controlado, sem apagar histórico.
- Mudanças de schema/dados precisam de estratégia compatível e reversível.

## Decisão operacional atualizada em 2026-12-02

- O workflow do agente está configurado para executar por `schedule` a cada 12 horas e também aceita `workflow_dispatch` manual. O agendamento só fica ativo quando a versão do workflow estiver integrada à branch padrão.
- Quando a entrada manual está vazia (ou a execução é agendada), o agente consulta `AGENTS.md` e `docs/TASK-BOARD.md`, escolhe a próxima etapa pendente na ordem do roteiro e trabalha em uma única unidade por ciclo.
- Se existir PR de agente aberta, o ciclo aguarda para evitar duplicação; depois que a PR for integrada/fechada, o próximo agendamento pode selecionar a etapa seguinte.
- A execução autônoma não concede aprovação automática. PR aberta permanece em andamento.
- Após checks verdes e cumprimento integral das proteções automáticas aplicáveis, a integração e o deploy automáticos ficam autorizados, sem revisão humana rotineira de PR. Nenhuma regra do GitHub pode ser ignorada.
- A conclusão só é registrada com evidência de PR integrada, checks aprovados e, quando aplicável, deploy e health check concluídos.

## Estado real verificado em 2026-12-02

- O workflow `.github/workflows/agent-gate.yml` e `scripts/agent-gate/` ainda representam um gate somente leitura; o gate atual não integra PRs.
- O executor generativo em `scripts/engineering-agent/run.mjs` consulta Gemini, limita os arquivos, cria branch e PR; não faz merge nem publica diretamente.
- O workflow do executor está configurado para rodar a cada 12 horas e por `workflow_dispatch`; o campo `task` manual é opcional. Sem tarefa fornecida, o executor consulta o roteiro e o quadro e seleciona a próxima etapa pendente.
- O executor requer `GEMINI_API_KEY` e `AGENT_PR_TOKEN`. A configuração e os valores desses secrets não são visíveis para esta auditoria e não foram comprovados. O token deve ter somente as permissões mínimas necessárias neste repositório e não pode ser exposto ao Pages.
- A proteção de caminhos do executor rejeita symlinks, duplicatas, exclusões, arquivos ocultos e caminhos fora do escopo.
- O SHA citado em auditorias anteriores da PR #70 é apenas um registro histórico; o SHA operacional deve ser obtido novamente da API do GitHub em cada execução. Nunca reutilizar SHA armazenado em documentação.
- **Ainda não existe integrador automático validado, auto-merge condicionado, health check pós-deploy nem recuperação automática verificada.** A implementação desses mecanismos é uma etapa pendente; esta política define o comportamento desejado, não afirma que ele já esteja operacional. O metadado do repositório consultado indica `allow_auto_merge=false`; essa configuração precisa ser habilitada pelo administrador antes de usar auto-merge nativo do GitHub.


## Human Gate — decisão do autor (2026-12-02)

As regras vinculantes de aprovação, classificação de risco, bloqueio de mudanças sensíveis, checks cumulativos, proteção de branch, integração condicionada ao SHA e publicação estão em [Human Gate](./HUMAN-GATE.md).

- PR comum e não sensível: sem revisão humana rotineira; merge, deploy e publicação automáticos somente depois de todos os testes/checks obrigatórios passarem no SHA exato e todas as proteções aplicáveis serem satisfeitas.
- PR sensível ou de segurança: bloqueada para aprovação humana explícita. Não integrar nem publicar automaticamente.
- Se branch protection exigir review humano para uma PR comum, parar e solicitar ajuste administrativo humano da configuração; não simular aprovação nem contornar proteção.
- Uma PR aberta não é aprovação nem conclusão. Conclusão exige merge confirmado e deploy/health check bem-sucedidos quando aplicáveis.
- Esta política é a regra desejada. O integrador automático e o health check ainda precisam ser implementados e comprovados antes de afirmar que a publicação autônoma está ativa.


## Contrato mínimo da policy — revisão de 2026-12-02

- `GateInput.headSha` representa o HEAD atual obtido da API do GitHub imediatamente antes da avaliação.
- Cada `GateCheck` precisa carregar `headSha`; um check só satisfaz requisito se nome, conclusão e SHA corresponderem ao HEAD atual. Check de SHA anterior bloqueia a decisão e exige nova coleta.
- `openAgentPrs` representa exclusivamente o número de OUTRAS PRs de agente abertas; o limite é zero, em concordância com a regra de proposta única.
- O gate puro recebe dados; não autentica nem coleta evidências. O futuro integrador confiável ainda deverá obter check-runs e SHA diretamente da API, verificar árvore Git completa (incluindo modos de arquivo, symlinks, submódulos, renames e exclusões) e falhar fechado se qualquer página/dado estiver ausente.
- A policy atual exige o check `build`. O workflow precisa demonstrar que esse job executa `npm test`, `npm run lint` e `npm run build`; verificações de segurança só podem ser declaradas obrigatórias depois de existirem como checks reais e protegidos no GitHub. O ruleset atual ainda não exige checks, portanto esta policy isolada não constitui proteção operacional.
