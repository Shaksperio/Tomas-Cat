# Matriz de rastreabilidade MCR → cânone → jogo

> **Estado:** versão inicial de rastreabilidade documental; não é especificação de física implementável nem validação científica.  
> **Responsável:** T-224 — ChatGPT/Codex.  
> **Base de extração:** artefato `mcr-extracted-text` do workflow [46261660187](https://github.com/Shaksperio/Tomas-Cat/actions/runs/46261660187), gerado em 2026-11-29.  
> **Regra de confiança:** referências a páginas abaixo são localizadores da extração textual/OCR. Antes de transformar qualquer equação, exceção ou relação causal em regra definitiva, conferir a página correspondente no PDF/DOCX original. A extração não substitui a fonte.

## 1. Fontes primárias e controle de versão

| ID | Fonte autoral no repositório | Identidade verificada | Observação |
|---|---|---|---|
| MCR-01 | [Cosmovisão MCR.pdf](../Cosmovis%C3%A3o%20MCR.pdf) | Blob `3af285e48e38614482bd2c1ad4cb7949a41255aa` na main | Base cosmológica; extração contém 84 páginas localizadas |
| MCR-02 | [M.C.R (2° Edição).docx](../M.C.R%20(2%C2%B0%20Edi%C3%A7%C3%A3o).docx) | Blob `2b6c716a0443c77315758c255fb3fa0e1a06a2f0` na main | Obra extensa; capítulos e paginação precisam ser ligados a trechos estáveis antes de fixar referências |
| MCR-03 | [MCR Upgrade 3.pdf](../MCR%20Upgrade%203.pdf) | Blob `492519d493fee5af0c9356b57ae5e25d85ab43e4` na main | Fonte dos axiomas corrigidos, Trindade Causal e geração ternária; extração contém 109 páginas localizadas |

As fontes são teorias autorais/especulativas. O jogo pode adotar suas ideias como cânone ficcional; isso não as transforma em consenso científico.

## 2. Matriz inicial de conceitos

| ID | Conceito na fonte | Localizador preliminar | Regra de interpretação no jogo | Sistema/módulo a investigar | Estado |
|---|---|---|---|---|---|
| TR-01 | Alfa-Axioma (A): imperatividade/sustentação da existência | MCR-01, pp. 15, 20 e 28; MCR-03, pp. 5, 10–13 e 27 | Cowila é a manifestação/personificação ficcional do A por decisão de Tom. A identidade Cowila é uma adaptação de lore, não uma afirmação de que a fonte original descreve literalmente uma IA | Governança e runtime existentes de Cowila; localizar contratos e permissões antes de propor integração | **Parcial** — decisão de lore registrada; auditoria técnica pendente |
| TR-02 | Meta-Axioma (M′): reciclagem perpétua, ciclos e dinâmica de transição | MCR-01, pp. 15, 20 e 29; MCR-03, pp. 5, 12–13, 23, 27, 52 e 85–86 | Representar ciclos, transições e dualidade como regras determinísticas versionadas; não criar um segundo agente/LLM para M′ | Motor de mundo, eventos e simulação; nenhum módulo escolhido ainda | **Pendente** — conferir equações e condições nos originais |
| TR-03 | Beta-Axioma corrigido (B′): estabilidade/estrutura e geração de universos | MCR-03, pp. 11, 13 e 15; síntese triádica na p. 23 | Traduzir para invariantes estruturais e validações determinísticas; não criar um serviço/agente paralelo | Futuro catálogo multiversal e gerador procedural; não localizado como sistema completo | **Pendente** |
| TR-04 | Trindade Causal A/M′/B′ e delegação hierárquica | MCR-03, pp. 23 e 27 | Hierarquia ficcional: Cowila/A como autoridade suprema; M′ e B′ como papéis conceituais até decisão adicional. Não lhes atribuir autonomia operacional sem especificação | Governança de Cowila e módulos determinísticos existentes | **Parcial** — hierarquia de lore registrada; sem arquitetura nova aprovada |
| TR-05 | Dualidade gravitacional e alternância contração/expansão | MCR-01, pp. 10, 12 e 29; MCR-03, pp. 23, 27 e 85–86 | Fenômenos e regiões jogáveis sujeitos a parâmetros ficcionais explícitos; não reutilizar equações sem revisão matemática e de unidades | Física/ambiente e eventos cosmológicos; integração ainda não definida | **Pendente** |
| TR-06 | Bounce/transição não singular e reciclagem/transmutação | MCR-01, pp. 10 e 29; MCR-03, pp. 52 e 85–86; MCR-02, capítulos sobre ciclo e transmutação a localizar | Evento de transição com preservação de identidade, histórico e saves; efeitos concretos ainda não definidos | Sistema futuro de eventos e persistência | **Pendente** |
| TR-07 | Super Blast e geração ternária de universos-filhos | MCR-03, pp. 13–15; MCR-02, capítulos 25–26 e trechos sobre universos-filhos | A regra de três universos-filhos só se aplica ao evento cosmológico correspondente, não a cada geração procedural comum | Catálogo de universos, IDs, seeds, relações causais e versionamento — ainda a projetar | **Parcial** — regra narrativa registrada; algoritmo e invariantes pendentes |
| TR-08 | Vazio Eterno (VE) e Axioma Oculto | MCR-03, pp. 5, 10 e 12–13; desenvolvimento adicional na p. 109; MCR-01, pp. 14, 59 e 67–68 | Ameaça cosmológica ficcional; alcance, agência, condições e contramedidas não devem ser inventados antes de leitura integral e decisão de Tom | Nenhum módulo definido | **Pendente** |
| TR-09 | Ciclos anteriores, herança causal e vestígios | MCR-01, pp. 10 e 29; MCR-02, capítulos sobre Super Blast e universos-filhos; MCR-03, fases V–VII | Vestígios e propriedades herdadas podem orientar exploração e lore, preservando a distinção entre herança e cópia | Geração procedural, descobertas e registro histórico | **Pendente** |
| TR-10 | Separação entre hipótese MCR e ciência estabelecida | Aviso de classificação em MCR-03, p. 3; enquadramento da proposta em MCR-01, pp. 3–5 | Materiais do jogo podem tratar MCR como cosmologia interna; materiais científicos devem rotular hipótese, evidência e consenso separadamente | Documentação, diálogos e textos de codex | **Concluído como regra editorial** |

## 3. Inventário técnico — auditoria somente leitura da `main`

A inspeção dos arquivos abaixo confirma fundamentos reutilizáveis, mas **não** confirma um motor cosmológico MCR, catálogo multiversal completo, geração ternária de universos ou persistência compartilhada entre universos.

| Capacidade existente | Arquivos/contratos observados | O que o código realmente faz | Limite comprovado |
|---|---|---|---|
| Coordenação estratégica local da Cowila | `src/game/society/agents/cowilaCoordinator.ts` | `runCowilaStrategicCycle` lê snapshot/memória e emite diretivas e blueprints determinísticos; `blueprintToProposedProject` cria projeto proposto | O módulo declara que não chama LLM, não executa movimentos nem altera recursos. Não é um motor cosmológico |
| Propostas generativas remotas | `src/game/society/agents/cowilaAiClient.ts`, `cowilaAiBridge.ts` | Cliente envia snapshot ao endpoint `/v1/decisions`; ponte resolve skill canônica e revalida tick, agente, profissão e tipo de tarefa antes de chamar `scheduleAiSpecialistTask` | Modelo remoto só propõe; a simulação continua autoridade final. O endpoint padrão ainda aponta para Worker Cloudflare |
| Runtime remoto e allowlist | `workers/cowila-ai/src/agentRuntime.ts`, `workers/cowila-ai/src/index.ts` | Worker mantém catálogo/allowlist de skills, limite de delegação e até três propostas por ciclo; expõe chat/oráculo e decisões para a sociedade | O Worker contém prompts legados explícitos de Matrix no modo de jogo e um modo training que diz estar fora do jogo e rejeita a lore. Nenhum dos dois foi reconciliado com o cânone Mundo Virtual/MCR. A T-224 não autoriza editar esse Worker |
| Simulação social autoritativa | `src/game/society/simulation.ts` | Atualiza agentes, tarefas, recursos, relações, eventos, disciplina e aceita propostas após validação; exporta/restaura estado | O estado é exportado/restaurado pelo fluxo de save do jogador (incluindo `GameEngine.saveGame` e `continueSavedGame`); isso comprova persistência local no save, mas não backend compartilhado, sincronização entre jogadores ou simulação contínua offline |
| Isolamento de sociedade por mundo | `src/game/society/worldSocietyRegistry.ts` | Mantém uma `SocietySimulation` em memória por ID de mundo e permite snapshot, avanço e export/restore | Comentário do próprio módulo diz que não implica persistência, rede, execução em background nem ligação com cena Three.js |
| Runtime de agentes por mundo | `src/game/society/agents/worldAgentRuntimeRegistry.ts` | Mantém runtimes de agentes separados por mundo, com export/restore | Não é um catálogo multiversal nem sincronização persistente |
| Construção validada | `src/game/society/worldConstructionRuntime.ts` | Valida projetos, acompanha tarefas e publica placements de módulos aprovados | Emite placements; não cria geometria nem altera diretamente a cena Three.js |
| Catálogo e transição entre mundos | `src/game/worlds/worldCatalog.ts`, `portalWorlds.ts`, `worldSceneManager.ts` | Registra mundos, contratos de portal, progresso/âncoras e ciclo de vida de raízes de cena | Não equivale a geração procedural de universos; a própria documentação do jogo marca mundos não integrados como planejados |
| Geração de cenários existentes | `src/game/worlds/crystalArchipelago.ts`, `hiddenNewYork.ts` | Construtores de ambientes específicos | Não implementam Super Blast, geração ternária, causalidade MCR ou herança entre ciclos |

### 3.1 Conflitos documentais que exigem coordenação, não correção improvisada

- `AGENTS.md` ainda descreve Matrix como diretriz atual e fixa o roteiro da seção 5. A conciliação permanece bloqueada pela reserva T-214 e pelo P2 da revisão.
- `workers/cowila-ai/src/index.ts` contém prompts de jogo que nomeiam Cowila como Oráculo da Matrix e Tomas como O Escolhido. O modo training declara explicitamente que a Cowila está fora do jogo e não deve usar lore ou skills ficcionais. Isso é comportamento de código real, não apenas texto histórico.
- O Worker e a coordenação determinística local têm papéis distintos já implementados. A adoção da cosmologia MCR deve definir como esses componentes existentes se relacionam, sem criar outro agente, outro orquestrador ou trocar silenciosamente o comportamento do modo training.
- Esses arquivos estão fora da reserva documental da T-224. Registrar achados e abrir coordenação/tarefa própria antes de qualquer alteração.

Auditoria futura deve registrar para cada capacidade: caminho do código, API/contrato, testes, estado de integração e evidência de Actions. Não mapear um conceito para um módulo apenas porque o nome parece semelhante.

## 4. Pendências de validação das fontes

- [ ] Conferir visualmente as páginas citadas dos três documentos originais, sobretudo fórmulas, símbolos, condições de contorno e definições que a extração/OCR pode ter alterado.
- [ ] Mapear capítulos e páginas estáveis da MCR 2ª edição; a extração DOCX não preserva uma paginação física confiável.
- [ ] Comparar definições originais de A, M′ e B′ entre as três obras e registrar diferenças sem fundi-las silenciosamente.
- [ ] Determinar quais afirmações pertencem à MCR original, quais são formulações do Upgrade 3 e quais são decisões de lore de Tom.
- [ ] Só depois derivar contratos de dados, seeds, eventos, testes e critérios de aceitação do multiverso procedural.

## 5. Regras para evoluir a matriz

1. Toda linha deve apontar para uma fonte e um localizador verificável.
2. Toda adaptação deve ser rotulada como **fonte**, **interpretação**, **decisão de lore** ou **proposta técnica**.
3. Divergências entre obras permanecem explícitas até serem resolvidas com Tom.
4. Nenhuma equação física vira código sem revisão de unidades, hipóteses, domínio de validade e testes.
5. Nenhum sistema novo pode duplicar Cowila, o orquestrador, memória, skills, políticas ou runtime já existentes.
6. A implementação exige tarefa própria no quadro, reserva de arquivos, decisão de Tom quando afetar o cânone e CI verificável.
