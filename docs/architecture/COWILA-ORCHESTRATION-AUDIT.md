# Auditoria de Orquestração da Cowila — Runtime, Agentes e Engenharia

> T-230 — auditoria somente documental do estado encontrado na `main` em 2026-12-02.
>
> Objetivo: distinguir o que Cowila já coordena dentro do jogo, o que existe como infraestrutura e o que falta para ela coordenar criação e desenvolvimento do próprio projeto.
>
> Não altera Worker, runtime, workflows nem arquivos reservados por outras tarefas.

## 1. Resultado executivo

A base atual já possui uma integração real entre o motor do jogo, o serviço de IA Cowila e os agentes especialistas habitantes. Portanto, não é correto afirmar que toda a ponte de decisões remotas esteja apenas em patch ou desconectada: o `GameEngine.ts` da `main` importa `requestCowilaDecision` e `applyCowilaAiDecision` e chama o serviço no ciclo da sociedade.

Mas essa integração é **estreita e especializada**:
- controla propostas de tarefas para agentes habitantes da sociedade do jogo;
- consulta o Worker em intervalos de 25 ticks;
- limita a resposta a até três propostas por ciclo e delegação de um nível;
- revalida cada proposta no motor determinístico;
- não coordena agentes de engenharia de software que planejam, editam, testam e abrem PRs no repositório;
- o prompt do chat do modo jogo ainda contém a identidade antiga de “Oráculo da Matrix” e “Tomas é O Escolhido”.

Conclusão: há uma fundação funcional de IA estratégica dos habitantes, mas ainda não há uma Cowila integrada como coordenadora global de todos os domínios de criação e desenvolvimento do jogo.

## 2. Fluxos confirmados na main

### 2.1 Coordenação local determinística

Arquivo: `src/game/society/agents/cowilaCoordinator.ts`

- Implementa `runCowilaStrategicCycle`, função pura e determinística.
- Lê snapshot e memória opcional.
- Escolhe foco de recursos, prioridades profissionais, blueprint de módulo aprovado e agentes destacados.
- Converte blueprint em projeto proposto.
- Não chama LLM, não executa movimento nem altera diretamente recursos/estado.

Isto é um coordenador estratégico local/fallback, não a inteligência geral do projeto.

### 2.2 Orquestrador de especialistas

Arquivo: `src/game/society/agents/orchestrator.ts`

- `runSpecialistCycle` seleciona skills por profissão e snapshot.
- Aplica viés de aprendizagem de skills.
- Autoriza propostas via política e devolve relatório determinístico.
- Não executa diretamente as tarefas nem altera o mundo no ato de planejar.

### 2.3 Ponte remota integrada ao motor

Arquivos:
- `src/game/society/agents/cowilaAiClient.ts`
- `src/game/society/agents/cowilaAiBridge.ts`
- `src/game/society/agents/cowilaAiBridge.test.ts`
- `src/game/GameEngine.ts`

Confirmações:
- O cliente usa `VITE_COWILA_AI_URL` ou endpoint padrão `https://tomas-cowila-ai.antonyopintor.workers.dev`.
- Envia snapshot reduzido da sociedade para `POST /v1/decisions`: tick, recursos, agentes, profissões, estados, tarefas permitidas e eventos recentes.
- O `GameEngine.tick` consulta a IA a cada 25 ticks, sem bloquear o frame; evita chamadas duplicadas e ignora respostas referentes a outra sociedade/tick.
- A ponte mapeia propostas para skills canônicas, verifica agente/profissão/tipo de tarefa, limita prioridade e revalida por `scheduleAiSpecialistTask`.
- Decisões muito antigas/futuras são rejeitadas; testes cobrem proposta válida, tarefa incompatível, atraso, conclusão de tarefa e validação temporal.
- Falha de rede não interrompe o caminho determinístico local.
- A simulação salva a evolução da sociedade local no save do jogador; isso não demonstra backend compartilhado nem evolução contínua quando o jogador está desconectado.

Esta é uma integração real para tarefas dos habitantes, limitada ao catálogo de tarefas existente. Não é um sistema genérico para agentes de desenvolvimento de software.

### 2.4 Runtime de delegação do Worker

Arquivo: `workers/cowila-ai/src/agentRuntime.ts`

- Versão reportada: `1.0.1`.
- Profundidade máxima: 1.
- Máximo de propostas por ciclo: 3.
- Skills espelhadas: engenheiro comunitário, operário, guardião, agricultor, lenhador, minerador, carpinteiro e comerciante.
- Capacidades: `world.read_snapshot`, `society.propose_task`, `construction.propose_blueprint`, `memory.read_agent`.
- As capacidades são leitura/proposta; o Worker não é o executor do estado do mundo.
- `authorizeDelegation` valida agente ocioso, skill, tarefas permitidas, profundidade, prioridade e justificativa.

O catálogo do Worker é um espelho de segurança das skills do cliente. Alterações devem preservar sincronização entre os dois catálogos e coordenação com os owners.

### 2.5 Worker e separação de modos

Arquivo: `workers/cowila-ai/src/index.ts`

Foram encontrados três comportamentos distintos:
1. Chat de treinamento: prompt diz explicitamente que Cowila está fora do jogo e não deve usar lore nem skills do jogo. Isso é coerente com o laboratório, mas não é o contexto de conhecimento integral do produto.
2. Chat do modo jogo: prompt ainda descreve Cowila como “Oráculo da Matrix” e Tomas como “O Escolhido”. Isso conflita com o cânone Mundo Virtual aprovado.
3. Endpoint `/v1/decisions`: prompt descreve Cowila como coordenadora estratégica dos agentes habitantes e exige propostas JSON limitadas às permissões recebidas.

A correção não deve simplesmente copiar o currículo inteiro para o prompt. É necessário um mecanismo de recuperação contextual versionado, com contexto diferente para laboratório, conversa com o jogador, coordenação da sociedade e engenharia do repositório.

## 3. O que ainda não existe como capacidade global

Não foi demonstrado, na integração do jogo auditada, um orquestrador que:
- conheça o estado de todos os módulos, teorias, contratos, tarefas, PRs e cronograma;
- selecione agentes de engenharia por especialidade (cosmologia, matemática, planetas, ecologia, narrativa, renderização, QA);
- crie planos de execução multi-etapas com dependências e ownership;
- delegue subtarefas de código em branches isoladas;
- execute testes e acompanhe CI no SHA exato;
- consolide relatórios e apresente PRs para aprovação do autor.

Existe uma tarefa de agente autônomo de engenharia, T-104 / PR #70, separada do runtime dos habitantes. A auditoria anterior da PR #70 identificou necessidade de restringir a execução a solicitações explícitas, retirar agendamento automático e remover qualquer expectativa de auto-merge. Essa PR deve ser atualizada pelo owner da reserva; não alterar `scripts/engineering-agent/**` nesta tarefa.

Também existem fluxos em PRs separadas para identidade, abertura, CNG e outras áreas. Cowila precisa ler esses estados do GitHub e do quadro, mas não assumir ownership nem fazer merge.

## 4. Lacuna crítica de identidade e contexto

O Worker do modo jogo ainda utiliza a antiga lore Matrix/Escolhido. Isso é um conflito ativo com a narrativa Mundo Virtual e com o plano mestre MCR.

Ajuste necessário em tarefa específica e com o owner de `workers/cowila-ai/**`:
- substituir o prompt legado pelo cânone aprovado do Mundo Virtual;
- incluir a identidade de Cowila como IA da nave/sistema e coordenadora central, sem atribuir capacidades não implantadas;
- definir limites de conhecimento: MCR como fonte rastreável, ficção como camada de jogo e algoritmos como especificação técnica;
- criar contexto recuperável por tarefa, não um prompt gigante;
- preservar o modo training fora do jogo, com fronteira clara;
- manter validação determinística, allowlists e separação de credenciais.

A tarefa T-230 não altera o Worker nem invade a reserva existente. Deve ser coordenada com o responsável pela área e registrada como tarefa de implementação própria antes de qualquer mudança.

## 5. Arquitetura-alvo recomendada

Separar quatro planos com contratos explícitos:

### A. Project Knowledge Plane
Índice versionado de plano mestre, currículo, fontes MCR, matriz, contratos, módulos, quadro, PRs, decisões e evidências. Cada trecho contém origem, versão/commit, classificação e validade.

### B. Cowila Coordinator Plane
Interpreta o pedido do autor, recupera contexto, formula objetivo, divide em tarefas, verifica dependências/owners, seleciona agentes e acompanha progresso. Mantém um registro de execução auditável.

### C. Specialist Execution Plane
Agentes especializados recebem um contrato limitado. Para agentes de mundo, propõem ações de jogo. Para agentes de engenharia, produzem alterações em branch/PR. Não misturar permissões dos dois ambientes.

### D. Deterministic Authority and Human Approval Plane
No jogo, motor determinístico valida e aplica propostas. No repositório, CI, Agent Gate, revisão e aprovação humana controlam merge/publicação. Cowila não pode substituir esses gates.

## 6. Contrato comum de tarefa delegada

Campos mínimos:
- `taskId`, objetivo, justificativa e prioridade;
- domínio e agente responsável;
- fontes/contexto versionados (documento + commit);
- dependências e estado das tarefas relacionadas;
- entradas, saídas e contrato;
- allowlist de ferramentas/ações;
- arquivos permitidos e proibidos;
- limites de custo, tempo, profundidade e quantidade de propostas;
- riscos e necessidade de aprovação;
- critérios de aceite e testes;
- relatório, artefatos, PR/commit/SHA e estado de CI.

O contrato deve ser adaptado ao tipo de agente. Um agente habitante não recebe token GitHub; um agente de engenharia não recebe autoridade para alterar estado do mundo ou segredos.

## 7. Sequência recomendada de implantação

1. **Concluir governança documental:** integrar plano mestre #109 e currículo #116 após revisão/CI, mantendo a dependência entre as PRs.
2. **Fechar base MCR/procedural:** validar T-225/#110, T-227/#112 e T-228/#113; não iniciar leis físicas ou parâmetros quantitativos sem auditoria e decisão.
3. **Conciliação do Worker:** criar tarefa de implementação com owner de `workers/cowila-ai/**` para corrigir prompt legado e estabelecer contexto versionado.
4. **Endurecer engenharia por PR:** owner T-104 atualiza #70 para execução apenas sob solicitação explícita, sem schedule e sem auto-merge; credenciais mínimas exclusivamente server-side.
5. **Criar Project Knowledge Plane:** indexar fontes, módulos, contratos, quadro, PRs e CI com proveniência.
6. **Criar Coordinator Plane:** plano/decomposição/delegação/relatório, sem permissões implícitas.
7. **Integrar agentes especialistas de engenharia:** cada agente trabalha em branch/PR isolada, respeitando reservas e owners.
8. **Prova ponta a ponta:** uma solicitação real de expansão cósmica gera plano, tarefas especializadas, resultados de teste e PR revisável; sem merge automático.

## 8. Estado e evidências consultadas

Arquivos da `main` consultados em 2026-12-02:
- `src/game/society/agents/cowilaCoordinator.ts` — blob `e3307cc5380e78ca4287240834ae48631541ac83`.
- `src/game/society/agents/orchestrator.ts` — blob `3069ed8c22769f540a5d415108eb7f30a43b6c4d`.
- `src/game/society/agents/cowilaAiClient.ts` — blob `e8026ed0d82a415e384959881a039a724c460794`.
- `src/game/society/agents/cowilaAiBridge.ts` — blob `3694e076b317ce9e0546ffb5b1b7414d7a478d22`.
- `src/game/society/agents/cowilaAiBridge.test.ts` — blob `cf4f3e6d000674c82635b971f63883a251cf4389`.
- `src/game/society/agents/catalog.ts` — blob `cc19508825e33ee5574b0c55aedb9c33c9cee11c`.
- `src/game/GameEngine.ts` — integração de consulta no `tick`, importando e chamando cliente e ponte.
- `workers/cowila-ai/src/agentRuntime.ts` — blob `3e6846c038a5d7e8ba1caa7de65a12b89b1df743`.
- `workers/cowila-ai/src/index.ts` — blob `a4903f44ab87e3a47aa0df352b00a496f23e97e5`.

PRs/tarefas relacionadas consultadas:
- #109 — plano mestre MCR, T-224.
- #110 — identidade cosmológica, T-225.
- #112 — matemática procedural, T-227.
- #113 — auditoria das fontes MCR, T-228.
- #116 — currículo integral Cowila, T-229.
- #70 — agente autônomo de engenharia, T-104.
- #76 — origem da ponte de skills, T-101.

Não foi executada suíte local nesta tarefa; esta é uma auditoria de leitura dos arquivos e dos snapshots do GitHub. Os estados de CI devem ser conferidos novamente no SHA atual de cada PR.

## 9. Critério de aceite

T-230 estará concluída quando:
- este inventário for revisado e consistente com os owners;
- a diferença entre coordenação dos habitantes e engenharia do projeto estiver documentada;
- a correção de identidade/contexto do Worker estiver atribuída a uma tarefa de implementação com owner;
- a arquitetura-alvo separar conhecimento, coordenação, execução e autoridade;
- nenhuma capacidade for declarada operacional sem prova de integração ponta a ponta.
