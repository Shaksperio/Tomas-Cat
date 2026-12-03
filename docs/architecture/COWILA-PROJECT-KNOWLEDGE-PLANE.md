# Cowila Project Knowledge Plane — contrato arquitetural

> T-231 — especificação documental. Esta entrega não implementa indexador, API, Worker, banco vetorial ou integração em runtime.

## 1. Objetivo

Dar à Cowila uma visão verificável e atualizável do projeto inteiro: cânone e narrativa, fontes MCR, plano mestre, currículo, matemática procedural, cosmologia, planetas/ecologia, gameplay, módulos, agentes, cronograma, quadro de tarefas, branches, PRs, testes e evidências de CI.

O plano é permitir que Cowila responda “o que sabemos, de onde veio, o que está implementado, quem é responsável e qual é o próximo passo seguro?” sem confundir intenção com capacidade já entregue.

## 2. Princípios não negociáveis

1. Proveniência em cada fato: fonte, seção/página/linha quando disponível, commit SHA, branch e data de observação.
2. Classificação epistemológica: fonte MCR autoral; interpretação/hipótese MCR; decisão explícita do autor; cânone ficcional; contrato técnico; código observado; teste/CI; proposta ainda não aprovada.
3. Estado temporal: PR, CI, branches e quadro mudam. Indexar snapshots com observedAt e SHA; nunca apresentar estado antigo como atual.
4. Autoridade da fonte: decisões explícitas mais recentes do autor prevalecem para produto/cânone; fontes MCR originais prevalecem para o que a teoria afirma; código e testes prevalecem para o que está implementado; CI no SHA prevalece para o que foi validado.
5. Sem inferência de capacidade: documentação não prova runtime; código não prova deploy; PR aberta não prova integração; build não prova validação visual ou comportamento em produção.
6. Contexto mínimo suficiente: recuperar apenas trechos pertinentes à tarefa, não injetar o repositório inteiro em cada prompt.
7. Segredos excluídos: nunca indexar tokens, Secrets, credenciais, dados privados de jogadores ou conteúdo de ambiente.
8. Separação de domínios: contexto do laboratório, chat do jogador, sociedade de habitantes e engenharia do repositório usam perfis e políticas diferentes.

## 3. Fontes e conectores

### 3.1 Fontes versionadas

- AGENTS.md, docs/TASK-BOARD.md e docs/architecture/AI-COORDINATION.md (este último apenas como histórico).
- Plano mestre MCR e matriz de rastreabilidade.
- Fontes originais MCR: docs/Cosmovisão MCR.pdf, docs/MCR Upgrade 3.pdf e docs/M.C.R (2° Edição).docx.
- Currículo integral da Cowila e auditoria de orquestração.
- Roadmaps, contratos, decisões aprovadas, documentação de módulos e testes.
- Código-fonte e testes, indexados por caminho e símbolo.
- Workflows e metadados de execução de CI, sem logs que contenham segredos.

### 3.2 Estado operacional do GitHub

Por consulta autorizada e somente leitura:
- tarefas abertas/concluídas e seus owners/reservas;
- PRs, branches, base/head SHA, arquivos alterados, dependências e reviews;
- check-runs e Actions associados ao SHA exato;
- commits recentes e relações de comparação.

Cada registro operacional inclui o instante da consulta. Se a consulta falhar ou estiver incompleta, retornar unknown/stale, nunca inventar status.

## 4. Esquema mínimo de conhecimento

| Campo | Significado |
|---|---|
| recordId | ID estável do fragmento |
| kind | source, decision, canon, plan, task, contract, code, test, pr, ci ou risk |
| domain | MCR, cosmology, planet, ecology, gameplay, society, agents, engineering, governance etc. |
| content | Texto do fragmento, sem segredo ou dado pessoal |
| sourcePath | Caminho ou identificador da fonte |
| locator | Página, seção, heading, símbolo ou linhas |
| commitSha | Commit que originou o conteúdo |
| observedAt | Data/hora de captura |
| authorityClass | Classe epistemológica |
| status | current, superseded, unverified ou stale |
| relations | IDs de tarefa, PR, módulo, dependência ou decisão relacionados |

O índice preserva texto original e metadados; embeddings, se usados no futuro, são apenas mecanismo de recuperação e nunca fonte de verdade.

## 5. Pipeline de ingestão

1. Descobrir fontes permitidas e respeitar AGENTS.md/TASK-BOARD.
2. Ler conteúdo e extrair headings, páginas, símbolos e referências.
3. Normalizar sem apagar o trecho original nem sua localização.
4. Classificar tipo, domínio e autoridade; classificações incertas ficam unverified.
5. Resolver relações para tarefas, PRs, módulos e decisões.
6. Registrar commit e instante de observação.
7. Publicar snapshot versionado e relatório de diferenças.
8. Marcar versões anteriores como superseded, sem apagar histórico.

Documentos PDF/DOCX mantêm referência à página original; OCR e extração automática são pistas até conferência visual da fonte.

## 6. Recuperação por tarefa

A consulta recebe taskId, objetivo, domínio, branch/base SHA, arquivos permitidos/proibidos e tipo de agente. A recuperação prioriza:
1. decisões e políticas aplicáveis;
2. tarefa/owner/reservas e dependências;
3. contrato técnico e estado real do módulo;
4. fontes primárias relevantes;
5. PRs/CI atuais;
6. testes e riscos.

A resposta inclui referências legíveis e separa fatos confirmados, fatos desatualizados, hipóteses e lacunas. Se houver conflito entre arquivos, reporta a divergência e aplica a precedência documentada, sem editar arquivos reservados.

## 7. Contrato de resposta para a Cowila

Toda resposta de conhecimento operacional deve produzir:
- Confirmado: afirmações com fonte e SHA.
- Planejado: itens do plano sem implementação comprovada.
- Em desenvolvimento: branch/PR e owner.
- Validado: testes/CI no SHA exato.
- Pendente/bloqueado: dependências, conflitos, revisão humana ou evidência ausente.
- Próxima ação segura: uma tarefa dentro do escopo e das reservas.

Quando o pedido for amplo, Cowila deve decompor em tarefas pequenas e dependentes, mas a delegação real só ocorre se o Coordinator Plane e os executores estiverem implementados e autorizados.

## 8. Segurança e governança

- O Knowledge Plane é leitura; não concede autorização de escrita.
- Cada agente recebe apenas o contexto e as ferramentas necessários à tarefa.
- Agentes de mundo não recebem token GitHub; agentes de engenharia não recebem autoridade para alterar estado do mundo.
- O plano de código segue modo PR: branches isoladas e PRs, sem merge/publicação automática.
- Alterações críticas em autenticação, persistência, infraestrutura, workflows, permissões ou segredos exigem revisão humana específica.
- Respeitar reservas e ownership mesmo quando o conhecimento recuperado expõe uma correção óbvia.
- Auditoria de consultas e fontes evita registrar conteúdo sensível.

## 9. Fases e critérios de aceite

### K1 — Inventário e proveniência
- Inventário completo das fontes autorizadas.
- Cada registro tem origem, SHA, locator e classe de autoridade.
- Testes para rejeitar registros sem proveniência e segredos conhecidos.

### K2 — Índice documental versionado
- Ingestão incremental de Markdown, TypeScript, PDF e DOCX.
- Preservação de páginas/linhas/símbolos e histórico.
- Relatório de alterações entre snapshots.

### K3 — Estado GitHub atualizado
- Leitura de tarefas, PRs, branches e CI com timestamps.
- Estados desconhecidos/stale representados explicitamente.
- Nenhuma permissão de escrita concedida pelo índice.

### K4 — Recuperação contextual
- Recuperação limitada por domínio, tarefa e perfil de agente.
- Citações/locators retornados junto com os fragmentos.
- Testes de precedência e de conflitos.

### K5 — Prova de ponta a ponta
Dado o pedido “gerar uma nova galáxia”, o sistema recupera MCR relevante, decisões do autor, identidade/PRNG, contratos cosmológicos, estado de galáxias/sistemas/planetas, owners e dependências; produz plano rastreável; e não delega nem edita arquivos reservados. A prova distingue plano, branch/PR criada, testes e CI. Nenhum merge automático.

## 10. Fora do escopo

- Não cria novo LLM, segundo orquestrador ou catálogo duplicado de skills.
- Não substitui a Cowila atual nem altera o Worker.
- Não presume que GitHub Pages execute backend persistente.
- Não implementa autonomia offline ou mundo avançando sem backend autoritativo.
- Não transforma hipóteses MCR em parâmetros físicos validados.
- Não altera arquivos reservados por T-214, T-105, T-104 ou outras tarefas.

## 11. Dependências

- Plano mestre e currículo Cowila: PRs #109 e #116.
- Auditoria de orquestração: PR #117.
- Auditoria de fontes MCR: PR #113.
- Identidade cosmológica: PR #110.
- Matemática procedural: PR #112.
- Agente de engenharia por PR: T-104 / PR #70.
- Correção do prompt do Worker e contexto de jogo: tarefa específica do owner T-105.

Esta especificação é uma proposta arquitetural. Nenhuma capacidade de indexação ou recuperação global é declarada como implementada até existir código, testes, CI e prova operacional.
