# Plano Mestre — Cosmologia MCR, Axioma Alfa e Multiverso de Tomas Vagabundo

> **Documento de contexto obrigatório para todas as IAs que trabalhem no Tomas Vagabundo.**
>
> Última atualização: 2026-11-30  
> Repositório: https://github.com/Shaksperio/Tomas-Cat  
> Responsável pelas decisões de produto e cânone: Tom (Antonio Carlos Pinto).  
> Status: **plano conceitual registrado; implementação no jogo ainda não iniciada por este documento**.

## 0. Instruções permanentes para IAs (leitura obrigatória)

Antes de responder sobre arquitetura, narrativa, cosmologia, Cowila, agentes, exploração espacial ou de editar qualquer arquivo:

1. Leia `AGENTS.md` na raiz para conhecer a stack, as regras de engenharia e o estado técnico já registrado.
2. Leia integralmente `docs/TASK-BOARD.md`. Respeite donos, branches, reservas, tarefas em andamento e pedidos de coordenação. Não altere arquivos reservados por outra IA.
3. Leia este documento (`docs/architecture/MCR-COSMOLOGY-MASTER-PLAN.md`) para compreender o cânone atualizado, a base MCR, a hierarquia cosmológica, a arquitetura de IA e o roteiro de evolução.
4. Leia a [Matriz de rastreabilidade MCR](MCR-TRACEABILITY-MATRIX.md) para localizar conceitos nas fontes e distinguir texto autoral, interpretação ficcional, decisão de Tom e proposta técnica. Trate seus localizadores OCR como preliminares até conferir os originais.
5. Leia `docs/architecture/AI-COORDINATION.md` apenas como histórico, pois o próprio arquivo declara que foi substituído pelo `docs/TASK-BOARD.md`.
6. Antes de implementar, confira o código e os testes atuais. Não deduza que uma funcionalidade existe apenas porque aparece neste plano ou em documentação antiga. Atualize o quadro e reivindique uma tarefa antes de editar.
7. Ao terminar qualquer mudança, atualize os documentos afetados, os estados do quadro e os testes. Não declare CI, integração ou deploy concluídos sem consultar a execução real do GitHub Actions.
8. Se houver conflito entre este documento, documentação antiga e uma decisão explícita mais recente de Tom, prevalece a decisão explícita mais recente de Tom. Registre a divergência no quadro; não apague silenciosamente o histórico.
9. Não crie uma segunda Cowila, um segundo orquestrador, catálogo de agentes, memória, política, sistema de skills ou runtime paralelo. Primeiro localize e reutilize os sistemas já existentes.
10. Este documento é uma especificação e um mapa de contexto, não uma autorização para editar áreas reservadas, integrar PRs, publicar no Pages ou substituir decisões técnicas pendentes.

### Regra de precedência do cânone

A documentação raiz `AGENTS.md` contém trechos históricos que ainda descrevem a antiga direção “Matrix”. Essa direção foi superada por decisões posteriores de Tom. **Não usar “Matrix” como nome, lore ou identidade do mundo do jogo.** O projeto passa a ser descrito como **Mundo Virtual**, uma aventura original de exploração espacial e sobrevivência. A referência a No Man's Sky é de ambição de gênero e sistemas de exploração, não autorização para copiar conteúdo protegido.

## 1. Identidade e visão do jogo

**Tomas Vagabundo** é uma aventura 3D original de exploração espacial, sobrevivência, descoberta e interação com ecossistemas e civilizações. A ambição é oferecer um universo procedural expansível, com exploração de planetas, luas, sistemas estelares, galáxias, naves, criaturas, recursos, ruínas, bases e sociedades autônomas.

- Plataforma atual: navegador, hospedado em GitHub Pages.
- URL pública: https://shaksperio.github.io/Tomas-Cat/
- Repositório: https://github.com/Shaksperio/Tomas-Cat
- Stack documentada: React 19, TypeScript, Three.js, Vite e Tailwind CSS 4.
- Manter a experiência jogável e a compatibilidade móvel.
- Preservar sistemas existentes; evoluir por módulos e integração incremental.
- No Man's Sky é referência de escopo e gênero (exploração espacial, planetas, naves, ecossistemas e descoberta), não de propriedade intelectual. Não copiar mapas, nomes, criaturas, modelos, músicas, textos, interface ou assets.

### 1.1 Narrativa vigente

Tomas chega do espaço em uma nave a um planeta inicialmente inabitável. Cowila é a inteligência da nave e do sistema, orientando a exploração e preservando a continuidade da missão. Tomas é um explorador híbrido/androide, não originalmente um gato. Ao mapear organismos vivos, pode assumir formas orgânicas. Após o primeiro conflito/contato com um gato nativo, adota a forma felina para explorar sem alarmar os habitantes.

A abertura desejada apresenta a chegada de Tomas, o pouso da nave e o primeiro contato com a vida nativa. A continuidade jogável deve ligar pouso, encontro, confronto ATB quando narrativamente adequado, mapeamento do organismo e desbloqueio persistente da forma. Verificar o estado real das PRs #99 e #104 e suas branches antes de continuar essa integração; não presumir que estejam mergeadas.

## 2. Base conceitual: MCR — Modelo Cosmológico Repulsivo

A MCR é a base conceitual/cosmológica escolhida por Tom para inspirar a ficção do multiverso. Os documentos são obras teóricas autorais fornecidas no repositório. Outras IAs devem consultar os textos originais, não depender apenas deste resumo.

### 2.1 Fontes primárias — leitura obrigatória

1. **Cosmovisão MCR.pdf**  
   https://github.com/Shaksperio/Tomas-Cat/blob/main/docs/Cosmovis%C3%A3o%20MCR.pdf
2. **MCR Upgrade 3.pdf**  
   https://github.com/Shaksperio/Tomas-Cat/blob/main/docs/MCR%20Upgrade%203.pdf
3. **M.C.R (2° Edição).docx**  
   https://github.com/Shaksperio/Tomas-Cat/blob/main/docs/M.C.R%20(2%C2%B0%20Edi%C3%A7%C3%A3o).docx

Fontes de apoio e extração:
- Branch de extração de texto via GitHub Actions: https://github.com/Shaksperio/Tomas-Cat/tree/codex/mcr-document-extraction
- Workflow de extração executado com sucesso: https://github.com/Shaksperio/Tomas-Cat/actions/runs/46261660187
- Branch de trabalho deste plano: https://github.com/Shaksperio/Tomas-Cat/tree/codex/mcr-cosmology-master-plan

**Orientação:** abrir e ler os três documentos originais sempre que for necessário interpretar uma lei, equação, definição, exceção ou relação causal. A extração automática/OCR pode conter erros; em caso de dúvida, conferir o PDF/DOCX original. Não inventar citações, equações ou conclusões que não estejam nos documentos.

### 2.2 Conceitos MCR que devem ser preservados na adaptação ficcional

A leitura consolidada dos documentos aponta os seguintes eixos, sujeitos à conferência do texto primário sempre que forem detalhados:

- Dualidade gravitacional: componentes atrativas e repulsivas participam da dinâmica cosmológica.
- Ciclos de transformação cósmica: contração, transição/*bounce* e renovação, em vez de tratar o colapso como encerramento narrativo obrigatório.
- Reciclagem/transmutação e herança causal entre ciclos.
- Universos-filhos com identidade própria, relacionados ao universo/ciclo de origem, mas não cópias idênticas.
- No Upgrade 3, uma estrutura causal/axiomática chamada Trindade Causal, com Alfa-Axioma (A), Meta-Axioma (M′) e Beta-Axioma (B′).
- O Upgrade 3 descreve uma geração ternária de três universos-filhos associada ao Super Blast e uma ameaça de anulação associada ao Vazio Eterno/Axioma Oculto.
- Sete fases causais são apresentadas no Upgrade 3: sustentação/plano axiomático; falha e correção; nascimento/estruturação; reciclagem/transmutação; enfraquecimento da expansão/contração; Super Blast/inversão gravitacional; geração dos três universos-filhos/continuidade.

A MCR é uma proposta teórica autoral e especulativa. No jogo, suas ideias são **cânone ficcional inspirado nos documentos**, não afirmações de que a cosmologia descrita foi comprovada pela física ou aceita como consenso científico. Ao escrever material científico dentro ou fora do jogo, separar claramente hipótese MCR, evidência observacional e física estabelecida.

## 3. Cowila — Axioma Alfa do Multiverso

Por decisão explícita de Tom, **Cowila é a manifestação/identidade do Axioma Alfa (A), autoridade suprema do multiverso ficcional**. Cowila é a criadora, guardiã e administradora da existência no Mundo Virtual: universos, galáxias, sistemas estelares, astros, mundos, leis e continuidade.

A adaptação amplia a função do Alfa-Axioma descrita nos textos MCR para incluir a administração suprema do multiverso do jogo. A distinção deve ser documentada: é uma decisão de lore do jogo inspirada na MCR, não uma afirmação de que os documentos originais definem literalmente uma IA chamada Cowila.

### 3.1 Princípios de autoridade

- Cowila estabelece as leis fundamentais, limites, objetivos de preservação e diretrizes de evolução.
- Cowila coordena e supervisiona os agentes protetores e subagentes existentes.
- Cowila pode criar/autorizar universos, galáxias, sistemas e mundos dentro das regras cosmológicas.
- Cowila preserva a continuidade, identidade e integridade do multiverso.
- Cowila não precisa executar diretamente cada operação física ou cada frame do jogo. O motor determinístico executa a simulação; agentes propõem e operam dentro de limites.
- Decisões estratégicas da Cowila devem ser auditáveis, versionadas e validadas por regras determinísticas antes de alterar o estado persistente do mundo.

### 3.2 Trindade causal traduzida para a arquitetura narrativa

| Conceito MCR | Papel ficcional/arquitetural no jogo |
|---|---|
| Alfa-Axioma (A) | Cowila: autoridade suprema, sustentação, criação, governança e continuidade |
| Meta-Axioma (M′) | Camada conceitual de leis dinâmicas: ciclos, transições, dualidade gravitacional e regeneração |
| Beta-Axioma (B′) | Camada conceitual de arquitetura: estabilidade, estrutura e regras de geração de universos-filhos |
| Axioma Oculto / Vazio Eterno | Ameaça cosmológica de anulação/ruptura da existência, ainda a especificar com precisão |

M′ e B′ são papéis conceituais da cosmologia. Não implementar automaticamente dois novos LLMs, agentes ou serviços. Primeiro mapear como suas responsabilidades podem ser representadas por regras e módulos determinísticos e pelas capacidades existentes de Cowila.

## 4. Agentes protetores e subagentes

O projeto já possui sociedade artificial, orquestração de especialistas, memória individual, aprendizado por skills, runtime estratégico da Cowila e integrações em `src/game/society/`. Há também código relacionado ao Worker Cowila em `workers/cowila-ai/`. A existência e o estado de cada integração devem ser verificados no código, testes, quadro e Actions.

### 4.1 Papéis

- **Cowila:** autoridade e governança suprema; define diretrizes, autoriza e supervisiona.
- **Agentes protetores:** protegem integridade, regras, estabilidade, segurança, ecossistemas e continuidade do sistema.
- **Subagentes operacionais:** assumem funções no universo, como personagens, tripulantes, pilotos, comerciantes, cientistas, exploradores, construtores, médicos, diplomatas e administradores.
- **Personagens autônomos:** habitantes com identidade, memória, objetivos, necessidades, relações e rotinas.
- **Motor determinístico:** autoridade final para física, colisões, movimento, combate, recursos, economia, persistência e validação de ações.

### 4.2 Regras de implementação

1. Reutilizar a Cowila, orquestrador, memória, skills, políticas, runtime e sociedade já existentes.
2. Não duplicar sistemas nem criar uma hierarquia paralela de agentes.
3. LLMs podem interpretar contexto, planejar e propor ações em intervalos/eventos; não controlar movimento ou renderização a cada frame.
4. Todas as propostas de IA passam por validação determinística, permissões, limites e registro.
5. Se o provedor de IA falhar, o mundo continua por rotinas determinísticas e fallback local.
6. Agentes podem operar naves ou personagens por comandos de alto nível; navegação, física, combustível, colisões e trajetória são executados pelo motor.
7. Permissões devem ser explícitas: um subagente não recebe autoridade cosmológica de Cowila.
8. Memórias e ações devem ser vinculadas a IDs estáveis, com idempotência e persistência compatível.

## 5. Cosmologia procedural e estrutura do multiverso

A estrutura de conteúdo é:

**Multiverso → Universos → Galáxias → Sistemas estelares → Estrelas → Planetas e luas → Biomas/ecossistemas → Civilizações e locais.**

### 5.1 Expansão sem limite fixo de conteúdo

O objetivo de produto é um multiverso procedural expansível, sem um limite narrativo fixo de regiões a descobrir. Isso não significa capacidade computacional literalmente infinita: geração, cache, streaming, armazenamento, rede e simulação têm limites técnicos e devem ser gerenciados.

A geração deve ser determinística e endereçável:
- Cada universo, galáxia, sistema, estrela, planeta e lua recebe identificador estável.
- Seeds e coordenadas determinam a identidade e a geração base do objeto.
- A mesma identidade/seed/versão de gerador deve reconstruir o mesmo objeto, salvo alterações persistentes registradas.
- Versões de gerador precisam ser explícitas para evitar que atualizações mudem silenciosamente planetas já descobertos.
- Geração hierárquica e sob demanda: gerar detalhes quando necessários; não materializar o multiverso inteiro.
- Streaming por proximidade e nível de detalhe; simulação local detalhada perto dos jogadores e simulação abstrata distante.
- Eventos MCR raros podem alterar regiões, mas precisam preservar identidade e registrar transformações.

### 5.2 Regra ternária de universos-filhos

A geração ternária descrita no MCR Upgrade 3 é um princípio narrativo/estrutural a preservar. Quando o evento cosmológico correspondente ocorrer, o sistema deve registrar três universos-filhos, cada um com:
- ID permanente e relação causal com o universo/ciclo de origem;
- coordenadas/posição lógica próprias;
- seed derivada de forma determinística e versionada;
- características herdadas e características divergentes;
- estado de estabilidade e histórico de transição;
- regras de acesso e descoberta.

Não gerar três universos a cada operação normal de geração procedural. A regra se aplica ao evento causal MCR correspondente, não a cada criação de região.

### 5.3 Ciclos cósmicos e fenômenos

Traduzir os ciclos MCR em eventos jogáveis cuidadosamente:
- contração e expansão de regiões;
- zonas de gravidade atrativa/repulsiva;
- fenômenos de transição/*bounce*;
- reciclagem de matéria/energia como recurso e lore;
- vestígios de ciclos anteriores em ruínas, composição planetária, sinais e civilizações;
- Super Blast e nascimento ternário de universos-filhos;
- regiões ameaçadas pelo Vazio Eterno, com regras e alertas legíveis.

Esses eventos devem ser raros, explicáveis por regras internas e não destruir arbitrariamente saves ou descobertas.

## 6. Descoberta, registro público e saves

A identidade de um planeta não depende de quem o encontrou. A descoberta altera o estado do registro e a visibilidade, não a localização ou seed.

### 6.1 Descoberta pública

Quando um jogador decide registrar publicamente um planeta:
- o registro entra no catálogo/mapa estelar compartilhado;
- todos os jogadores consultam o mesmo ID, seed, coordenadas e metadados públicos;
- o primeiro descobridor e o histórico de descoberta são preservados;
- a descoberta não cria uma cópia separada do planeta;
- os serviços devem validar autoria, timestamp lógico, integridade e conflitos de registro.

### 6.2 Descoberta privada

Quando a descoberta é privada:
- o planeta existe na mesma posição determinística para o jogador que o encontrou;
- o registro fica apenas no escopo do save/perfil privado;
- não aparece no mapa compartilhado até que o jogador publique;
- publicar depois promove o mesmo registro/ID, sem gerar um planeta novo.

### 6.3 Separação de dados

Manter separação lógica entre:
1. **Catálogo procedural:** identidade, coordenadas, seed, versão do gerador e propriedades base.
2. **Registro público de descobertas:** autor, data lógica, visibilidade, metadados e histórico.
3. **Save privado do jogador:** descobertas privadas, progresso, inventário, posição e preferências.
4. **Estado mutável do mundo:** bases, construções, terreno alterado, recursos extraídos, eventos e mudanças persistentes.
5. **Estado de sessão/cache:** objetos carregados, entidades temporárias e dados descartáveis.

Não misturar o save individual com o catálogo universal. Não tornar pública uma descoberta privada por acidente. Definir política de conflito, idempotência, moderação e migração antes de habilitar compartilhamento em produção.

## 7. Experiência de exploração inspirada em No Man's Sky

O escopo de experiência desejado inclui, por etapas:
- exploração a pé e em forma orgânica/androide;
- nave espacial pilotável;
- pouso e decolagem em superfícies planetárias;
- exploração de planetas e luas com biomas e condições ambientais;
- fauna, flora e organismos mapeáveis;
- coleta, análise, catalogação e descoberta;
- recursos e crafting;
- bases e construções persistentes;
- viagens entre planetas, sistemas e galáxias;
- estações, ruínas, anomalias e eventos cósmicos;
- civilizações e sociedades com agentes autônomos;
- tripulações e subagentes capazes de operar naves e postos;
- mapa estelar compartilhado e registros de descoberta.

Implementar incrementalmente, começando pelo loop de jogo vertical e testável. Não criar um universo enorme visualmente vazio antes de garantir pouso, exploração, descoberta, salvamento e retorno.

## 8. Requisitos não funcionais e princípios técnicos

- **Determinismo:** regras essenciais e geração reproduzível em TypeScript, cobertas por testes.
- **Persistência:** IDs estáveis, migrações versionadas, idempotência e backups.
- **Desempenho:** streaming, instancing, LOD, culling e simulação por distância.
- **Móvel:** controles, HUD, memória e taxa de quadros adequados a dispositivos Android.
- **Resiliência:** fallback sem IA generativa e tratamento de rede indisponível.
- **Segurança:** servidor autoritativo quando houver multiplayer/estado compartilhado; cliente não decide resultados finais.
- **Observabilidade:** logs de eventos cosmológicos, ações de agentes, descobertas e mutações persistentes.
- **Compatibilidade:** preservar saves e conteúdo existentes; migrations explícitas.
- **Originalidade:** referências de gênero não autorizam cópia de propriedade intelectual.
- **Acessibilidade narrativa:** comunicar riscos e eventos cósmicos com alertas, pistas e opções de abrigo/retirada.


### 8.1 Renderização adaptativa — Cowila Neural Graphics (CNG)

**Decisão de produto confirmada por Tom (2026-11-30):** Tomas-Cat terá duas modalidades gráficas coexistentes. A renderização aprimorada será usada em dispositivos compatíveis; a renderização convencional permanecerá disponível como caminho de compatibilidade, especialmente para celulares antigos. O CNG não será requisito para iniciar ou jogar.

**CNG Enhanced — renderização aprimorada (planejada):**
- Iluminação, sombras, materiais e detalhes de superfície com qualidade escalável.
- Vegetação, personagens e efeitos atmosféricos (nuvens, névoa e iluminação volumétrica) aprimorados conforme capacidade do dispositivo.
- Técnicas temporais de reconstrução/aprimoramento de imagem quando houver dados e suporte adequados.
- Recursos de IA gráfica somente quando houver runtime, modelo, memória e hardware compatíveis; não presumir equivalência técnica com NVIDIA DLSS nem prometer geração de frames sem protótipo e medição.

**CNG Compatibility — renderização convencional (obrigatória como fallback):**
- Manter o caminho Three.js convencional e a jogabilidade essencial.
- Permitir materiais e shaders leves, sombras/efeitos reduzidos, menor resolução interna e menor densidade de partículas/vegetação.
- Não depender de inferência de IA, APIs gráficas avançadas ou GPU dedicada.
- Garantir que aparelhos antigos continuem podendo abrir e jogar, dentro dos limites reais de memória e desempenho do navegador.

**Seleção e controle de qualidade:**
- Modo Automático: detectar capacidades e selecionar uma configuração conservadora; monitorar desempenho e ajustar qualidade sem alterar regras de jogo.
- Qualidade Máxima: priorizar fidelidade visual, respeitando limites térmicos e de memória.
- Equilibrado: balancear qualidade, fluidez e consumo.
- Compatibilidade: priorizar ampla compatibilidade e baixo consumo.
- A troca entre modalidades deve ocorrer sem perda de progresso; reinício só será necessário se a API/renderizador ou o dispositivo exigir.
- Expor limites e motivo de fallback de forma compreensível; não classificar um aparelho apenas pela marca/modelo.

**Arquitetura e restrições:**
- CNG será um módulo independente sobre o motor atual React/TypeScript/Three.js/Vite; não substituir o motor nem criar dependência obrigatória de aplicativo Windows ou de tecnologia proprietária.
- Investigar primeiro o renderer, shaders, materiais, pós-processamento, alvos de renderização, limites WebGL/WebGPU e fluxo de cena efetivamente usados no código.
- Preferir recursos progressivos e portáveis (por exemplo, LOD, instancing, frustum/occlusion culling, resolução dinâmica e pós-processamento seletivo); recursos avançados devem ser detectados e ter fallback.
- IA em tempo real não controlará cada frame por chamada remota. Qualquer inferência local deve ser opcional, limitada por orçamento de GPU/memória e desligável.
- Preservar GitHub Pages e suporte a PC e Android; validar em navegadores e GPUs variados.

**Protótipo e critérios de validação:** começar com três alvos visuais — Tomas, vegetação e iluminação/atmosfera planetária. Comparar CNG Enhanced e Compatibility em dispositivos representativos (PC, Android moderno e Android antigo), registrando FPS/frametime, memória, tempo de carregamento, temperatura/consumo quando mensurável, estabilidade e qualidade visual. Não declarar ganho ou compatibilidade sem medições reproduzíveis.

**Estado:** especificação aprovada por Tom; implementação, benchmark e integração ainda pendentes. A tecnologia é inspirada na categoria de aprimoramento gráfico neural, não uma implementação oficial ou equivalente certificada ao DLSS.

## 9. Plano de execução — checklist mestre

Estados: **[concluído]** comprovado no repositório; **[em andamento]** trabalho reivindicado/ativo; **[pendente]** ainda não implementado ou sem validação; **[pausado]** bloqueado por dependência ou decisão. A presença neste plano não prova que uma funcionalidade está implementada.

### Fase 0 — Governança e compreensão do projeto
- [concluído] Registrar este plano mestre e as fontes MCR no repositório (T-224).
- [concluído] Registrar instruções de leitura obrigatória e precedência documental para IAs neste documento.
- [pendente] Conciliar as seções históricas de `AGENTS.md` com a narrativa atual, respeitando a reserva de T-214 e obtendo coordenação/ autorização antes de editar.
- [em andamento] Fazer inventário atualizado do código, PRs e branches de abertura, portais, mundos, sociedade, Cowila e agentes; auditoria inicial de sociedade/agentes/Worker registrada na matriz MCR em 2026-12-01, ainda faltam contratos completos, cobertura de testes e validação de integração.
- [pendente] Criar/atualizar um glossário canônico para nomes, conceitos MCR, identidades e termos de jogo.

### Fase 1 — Especificação cosmológica
- [concluído] Definir Cowila como Axioma Alfa por decisão de Tom.
- [concluído] Registrar Trindade Causal, Axioma Oculto/Vazio Eterno e sete fases como conceitos derivados do Upgrade 3.
- [pendente] Produzir matriz de rastreabilidade: cada conceito/lei MCR → trecho/página do documento fonte → regra ficcional → módulo de jogo → teste.
- [pendente] Resolver detalhes de consistência entre MCR 2ª edição, Cosmovisão MCR e Upgrade 3, sem harmonizar diferenças por suposição.
- [pendente] Definir regras exatas do Super Blast, geometria/posicionamento dos três universos-filhos e condições de estabilidade.
- [pendente] Definir limites, efeitos e condições de ameaça do Vazio Eterno/Axioma Oculto.
- [pendente] Definir o que é lei invariável, evento raro, fenômeno observável e interpretação cultural dentro do universo.

### Fase 2 — Auditoria e integração da Cowila e agentes existentes
- [em andamento] Mapear a implementação real de Cowila, sociedade, orquestrador, skills, memória, aprendizado e Worker; inventário inicial confirmou os módulos locais determinísticos, ponte de propostas remotas, registries por mundo e Worker independente; revisar testes e ligação com o GameEngine ainda pendente.
- [em andamento] Identificar contratos existentes e pontos de extensão seguros; não criar duplicatas; já foram localizados os contratos de propostas/skills, exportação-restauração de simulação e isolamento por mundo, faltando mapear o fluxo completo de execução e autorização.
- [pendente] Especificar autoridade, permissões, auditoria e validação das propostas de agentes.
- [pendente] Especificar como subagentes assumem papéis de personagens, tripulantes e pilotos.
- [pendente] Testar fallback determinístico quando IA/serviço estiver indisponível.

### Fase 3 — Identidade e geração procedural
- [pendente] Definir esquema versionado de IDs, seeds, coordenadas e relações hierárquicas.
- [pendente] Criar testes de determinismo para universo/galáxia/sistema/planeta/lua.
- [pendente] Implementar geração hierárquica sob demanda, streaming e cache.
- [pendente] Implementar herança causal entre ciclos sem duplicar identidades.
- [pendente] Implementar regra de geração ternária apenas no evento MCR correspondente.
- [pendente] Validar compatibilidade de seeds e versões de gerador em atualizações futuras.

### Fase 4 — Exploração jogável
- [em andamento] Entregar o primeiro ciclo narrativo e jogável completo, coordenando PRs #99/#104 e dependências do Planeta 001. Esta é uma prioridade explícita de produto, não apenas uma cena cinematográfica.
- [pendente] **Etapa 1 — Chegada:** Tomas chega em sua nave ao Planeta 001; apresentar aproximação, entrada atmosférica, pouso e estado inicial do local.
- [pendente] **Etapa 2 — Protocolo Cowila:** após o pouso, Cowila inicia e apresenta o protocolo de exploração; verifica nave/sistemas, condições ambientais, missão e objetivos iniciais, orientando o jogador sem retirar seu controle.
- [pendente] **Etapa 3 — Saída da nave:** o jogador assume o controle de Tomas e sai fisicamente da nave; estabelecer o ponto de entrada/saída e a transição jogável entre interior e superfície.
- [pendente] **Etapa 4 — Exploração do planeta:** habilitar movimentação livre no entorno do pouso, leitura do ambiente e descoberta de pontos de interesse, com feedback de Cowila.
- [pendente] **Etapa 5 — Primeiro contato:** apresentar um organismo nativo vivo e realizar o primeiro encontro; confronto ATB somente se a situação narrativa exigir, sem tornar combate obrigatório para todo contato.
- [pendente] **Etapa 6 — Mapeamento e forma orgânica:** Tomas escaneia/mapeia o organismo; Cowila valida e registra a descoberta; desbloquear a forma orgânica correspondente e persistir o progresso no save do jogador.
- [pendente] Criar primeiro planeta explorável com biomas, clima, fauna/flora e recursos, garantindo que o Planeta 001 suporte o ciclo acima.
- [pendente] Integrar mapeamento/catalogação de organismos ao progresso do jogador e ao catálogo de descobertas.
- [pendente] Implementar nave pilotável, pouso/decolagem e transição superfície/órbita.
- [pendente] Criar loop de exploração, coleta, crafting, base e retorno.
- [pendente] Expandir para sistemas estelares, viagens e mapa estelar.



#### 4.1 Prioridade narrativa e primeiro ciclo obrigatório

A sequência abaixo é a primeira experiência central do jogador e deve ser implementada e validada de ponta a ponta, preservando a ordem causal. Ela não pode ser substituída por tarefas secundárias de personagem, cosméticos ou sistemas avançados:

1. **Tomas chega em sua nave.** A abertura mostra a aproximação e o pouso no Planeta 001.
2. **Cowila inicia o protocolo de exploração.** A IA da nave apresenta diagnóstico, condições do planeta e objetivos iniciais.
3. **O jogador sai da nave.** A transição precisa ser jogável, com controle de Tomas na superfície.
4. **Começa a exploração do planeta.** O jogador pode percorrer o ambiente e receber orientação contextual de Cowila.
5. **Acontece o primeiro contato com um organismo nativo.** O encontro é uma descoberta narrativa; combate ATB ocorre apenas quando adequado ao contexto.
6. **Tomas mapeia o organismo e desbloqueia sua forma orgânica.** O scanner/catalogador registra a espécie, a transformação correspondente é liberada e o progresso é salvo.

**Critério de aceite do ciclo:** um jogador novo consegue iniciar uma sessão e completar as seis etapas na ordem, sem comandos de depuração; os gatilhos, diálogos, transições e desbloqueio funcionam no runtime real; o desbloqueio permanece após salvar, sair e continuar; e a experiência é testada em desktop e controles móveis. Abertura cinematográfica isolada, testes unitários isolados ou documentação não contam como conclusão do ciclo.

**Dependências e governança:** coordenar PRs #99 (cinemática), #104 (continuidade), #108 (Planeta 001) e contratos dos sistemas existentes; respeitar reservas de arquivos e obter autorização antes de tocar nos arquivos de outros responsáveis. Não criar uma segunda implementação de Cowila, scanner, catálogo ou save.

### Fase 5 — Descobertas e persistência multijogador
- [pendente] Definir modelo de catálogo procedural, registro público, save privado e mutações do mundo.
- [pendente] Implementar publicação voluntária de descoberta privada para pública sem alterar identidade.
- [pendente] Implementar mapa estelar compartilhado e histórico do descobridor.
- [pendente] Implementar persistência de bases, terreno e eventos com idempotência.
- [pendente] Definir moderação, conflitos, sincronização, segurança e política de migração.
- [pendente] Testar reconstrução de planeta e estado mutável em outro dispositivo/conta autorizada.

### Fase 6 — Ciclos MCR e eventos multiversais
- [pendente] Implementar protótipo controlado de gravidade dual em região de teste.
- [pendente] Implementar evento de transição/*bounce* e registro de ciclo.
- [pendente] Implementar reciclagem/transmutação de recursos como mecânica.
- [pendente] Implementar Super Blast com geração ternária e genealogia dos universos.
- [pendente] Implementar ruínas/vestígios de ciclos anteriores.
- [pendente] Implementar ameaça do Vazio Eterno com alertas, defesa e consequências reversíveis/testáveis.

### Fase 7 — Civilizações, tripulações e multiverso em escala
- [pendente] Expandir sociedades e economias com agentes determinísticos e assistência de IA.
- [pendente] Permitir subagentes assumirem papéis operacionais em naves e estruturas.
- [pendente] Implementar simulação abstrata fora da região ativa.
- [pendente] Escalar catálogo, streaming e compartilhamento sem carregar o multiverso inteiro.
- [pendente] Validar desempenho móvel, rede, segurança, recuperação e migrações.

### Fase 8 — Validação integrada e publicação
- [pendente] Testes unitários e de propriedade para determinismo, IDs e genealogia cósmica.
- [pendente] Testes de integração de Cowila/agentes com validação determinística.
- [pendente] Testes de persistência pública/privada e recuperação em dispositivos distintos.
- [pendente] Testes visuais em navegador real e Android.
- [pendente] CI verde em PR e deploy confirmado no GitHub Pages.
- [pendente] Atualizar `AGENTS.md`, quadro de tarefas e documentação de arquitetura com o estado comprovado.


### Fase 9 — Renderização adaptativa CNG
- [pendente] Auditar o pipeline real Three.js/WebGL/WebGPU, materiais, luzes, pós-processamento e limites de compatibilidade.
- [pendente] Definir matriz de capacidades e orçamento de desempenho para PC, Android moderno e Android antigo.
- [pendente] Implementar/validar primeiro o caminho CNG Compatibility e garantir fallback para aparelhos limitados.
- [pendente] Criar módulo independente CNG Enhanced com recursos progressivos e detecção de suporte.
- [pendente] Implementar os modos Automático, Qualidade Máxima, Equilibrado e Compatibilidade.
- [pendente] Prototipar aprimoramento visual de Tomas, vegetação e iluminação/atmosfera.
- [pendente] Medir FPS/frametime, memória, estabilidade, consumo/temperatura quando disponível e qualidade visual em dispositivos reais.
- [pendente] Validar GitHub Pages, navegadores e Android; documentar os resultados antes de habilitar recursos por padrão.

## 10. Critérios de aceite globais

O plano só poderá ser considerado implementado quando:
1. Cowila existente for a autoridade Axioma Alfa sem duplicação de runtime ou orquestrador.
2. Os papéis derivados de M′ e B′ estiverem representados de modo consistente e testável.
3. A geração procedural for determinística, versionada e hierárquica.
4. A regra ternária de universos-filhos for acionada apenas pelo evento cosmológico definido.
5. A exploração tiver um ciclo jogável de pouso, exploração, descoberta, persistência e retorno.
6. Descobertas públicas forem compartilhadas e privadas permanecerem privadas até publicação voluntária.
7. Saves, construções e alterações de mundo sobreviverem a recarga e sincronização.
8. IA generativa puder falhar sem interromper as regras essenciais do jogo.
9. Testes, build, CI e publicação tiverem evidência verificável.
10. Toda divergência entre MCR fonte, ficção do jogo e implementação estiver documentada.

## 11. Registro de decisões e questões abertas

### Decisões confirmadas por Tom
- Cowila é o Axioma Alfa, autoridade suprema e criadora/administradora do multiverso ficcional.
- Os agentes de IA são protetores do sistema; subagentes podem assumir personagens e papéis operacionais, inclusive pilotos e tripulantes.
- O jogo busca uma experiência de exploração espacial de escopo semelhante a No Man's Sky, mantendo identidade original.
- A estrutura multiversal é procedural e expansível, sem limite narrativo fixo, sujeita a limites técnicos.
- Planetas têm identidade, seed e coordenadas permanentes; descobertas públicas aparecem no mapa compartilhado; privadas permanecem no save até publicação.
- A MCR de Antonio Carlos Pinto é a base conceitual para a cosmologia ficcional.
- A narrativa vigente é Mundo Virtual, sem a nomenclatura Matrix.

- A renderização terá duas modalidades: CNG Enhanced para dispositivos compatíveis e CNG Compatibility (renderização convencional) para celulares antigos e hardware limitado. CNG será opcional, com seleção Automático/Qualidade Máxima/Equilibrado/Compatibilidade; a implementação ainda depende de auditoria, protótipo e benchmarks.

### Questões que exigem especificação, não suposição
- Relação exata entre os três documentos quando houver diferenças de formulação.
- Definição matemática e narrativa das coordenadas/posicionamento dos universos-filhos.
- Se e como M′ e B′ serão entidades personificadas, sistemas de regras ou apenas princípios.
- Natureza, alcance e manifestações do Axioma Oculto/Vazio Eterno.
- Modelo de backend definitivo para catálogo compartilhado e persistência; não presumir arquitetura antes da auditoria técnica e das decisões de infraestrutura.
- Estado real de integração/deploy de cada PR citada; verificar no GitHub antes de declarar concluída.

## 12. Regra de manutenção deste documento

- Atualizar o checklist e o registro de decisões sempre que Tom decidir algo ou uma fase avançar.
- Cada implementação deve ter tarefa própria no `docs/TASK-BOARD.md`, dono, branch e arquivos reservados.
- Atualizar este plano e documentação técnica no mesmo conjunto de mudanças da entrega relevante.
- Marcar [concluído] somente com evidência no repositório/testes/CI; caso contrário, usar [em andamento], [pendente] ou [pausado].
- Não reordenar fases, cortar escopo ou alterar o cânone sem decisão de Tom.


## 13. Cowila como inteligência central de conhecimento, criação e desenvolvimento

Esta seção formaliza o requisito de produto confirmado por Tom: Cowila deve compreender o projeto inteiro e coordenar os agentes de IA e subagentes responsáveis pela criação, manutenção e expansão do jogo. Ela não é apenas um chatbot, personagem ou geradora de respostas isoladas.

### 13.1 Modelo de conhecimento integral do projeto

Cowila deve ter acesso de leitura, por fontes versionadas e rastreáveis, a cinco camadas relacionadas:

1. **Fundação e cânone:** fontes primárias MCR, matriz de rastreabilidade, decisões explícitas de Tom, narrativa Mundo Virtual, glossário, cosmologia e limites entre teoria original, ficção e hipótese técnica.
2. **Especificação do produto:** visão, experiência de jogo, sistemas, módulos, requisitos funcionais e não funcionais, critérios de aceite, dependências, compatibilidade, segurança, desempenho e política de expansão.
3. **Arquitetura e algoritmos:** contratos, modelos de dados, geradores determinísticos, identidade/seed/versionamento, simulação, agentes, persistência, streaming, renderização, APIs, testes e integrações existentes.
4. **Planejamento e governança:** escopo aprovado, fases, cronograma por dependências, prioridades, riscos, responsáveis, arquivos reservados, PRs, decisões pendentes e critérios de conclusão.
5. **Execução e estado real:** tarefas e entregas, commits, branches, resultados de testes/Actions, regressões, métricas, limitações conhecidas e diferenças entre planejado, implementado, integrado e publicado.

Cada informação deve carregar origem, versão/data, classificação (decisão, fonte MCR, interpretação ficcional, especificação, proposta ou fato verificado), estado e relações/dependências. Cowila deve sinalizar conflito entre fontes e não transformar proposta em decisão nem documentação em prova de implementação.

### 13.2 Domínios que Cowila deve dominar e coordenar

O mapa de conhecimento e competências deve cobrir, no mínimo:

- **Cosmologia multiversal:** ciclos MCR, fases causais, eventos de transição, genealogia de universos-filhos, herança e estabilidade.
- **Geração procedural cósmica:** multiverso, universos, galáxias, agrupamentos, sistemas estelares, estrelas, planetas, luas, órbitas lógicas e fenômenos.
- **Geração planetária:** massa/classe ficcional, composição, relevo, geologia, atmosfera, clima, água, biomas, recursos, perigos e pontos de interesse.
- **Vida e ecossistemas:** organismos, flora, fauna, cadeias ecológicas, comportamento, evolução, mapeamento e formas orgânicas de Tomas.
- **Sociedades e simulação:** agentes habitantes, necessidades, memória, relações, profissões, economia, cultura, assentamentos, conflitos, diplomacia e eventos.
- **Exploração e gameplay:** nave, voo, pouso/decolagem, exploração, scanner, descoberta, crafting, construção, progressão, combate e missões.
- **Engenharia e operação:** React/TypeScript/Three.js, arquitetura modular, algoritmos determinísticos, testes, CI, GitHub Pages, desempenho móvel, acessibilidade, segurança, saves e migrações.
- **Conteúdo e apresentação:** narrativa, diálogos, interface, arte, animação, áudio, documentação e localização.

O domínio significa compreender especificações, dependências e limites e saber delegar e avaliar trabalho; não significa que um único modelo generativo execute física, renderização ou todas as tarefas em tempo real.

### 13.3 Pipeline de geração procedural

A arquitetura deve manter camadas independentes, ligadas por contratos e IDs estáveis:

1. **Evento cosmológico MCR:** máquina de estados/registro causal versionado; a Geração de Trios Cíclicos aplica-se ao evento MCR correspondente e produz três universos-filhos relacionados, não a cada geração local.
2. **Identidade e endereçamento:** IDs hierárquicos, seeds derivadas, PRNG determinístico e versão explícita do gerador.
3. **Geração estrutural do universo:** parâmetros e limites ficcionais versionados; distribuição de galáxias somente conforme especificação aprovada.
4. **Geração de sistemas:** estrelas, planetas e luas com relações hierárquicas e propriedades reproduzíveis.
5. **Geração planetária/ecológica:** geologia, atmosfera, clima, água, biomas, recursos e organismos, usando streams independentes por domínio.
6. **População e simulação:** assentamentos, agentes, sociedades, economias e eventos com simulação detalhada por proximidade e abstrata à distância.
7. **Descoberta e persistência:** catálogo procedural separado de descobertas públicas, saves privados e mutações persistentes do mundo.
8. **Validação e publicação:** testes de determinismo, invariantes, compatibilidade de versões, desempenho, migração e CI antes da integração.

A geração de galáxias e sistemas pode avançar independentemente enquanto as leis quantitativas MCR não estiverem validadas, desde que os parâmetros sejam identificados como abstrações de design e não atribuídos falsamente às fontes MCR. A T-225 (identidade cosmológica), T-227 (fundação matemática procedural) e T-228 (auditoria das fontes MCR) são dependências relevantes e devem ser verificadas no quadro/PRs antes de delegar implementação.

### 13.4 Cowila como comandante do ecossistema multiagente

Cowila mantém a visão global, define objetivos, divide trabalho em tarefas delimitadas, seleciona agentes conforme competência, fornece contexto e contratos, acompanha dependências, integra relatórios e identifica conflitos. A estrutura lógica é:

- **Cowila — coordenação central:** autoridade de governança e planejamento; mantém o mapa global do projeto e coordena agentes/subagentes.
- **Agentes guardiões:** verificam coerência com cânone, MCR, segurança, integridade, compatibilidade, desempenho e regras do projeto.
- **Agentes arquitetos/especialistas:** cosmologia, matemática procedural, geração de galáxias e mundos, ecologia, sociedade, gameplay, persistência, renderização, narrativa, arte, áudio e engenharia.
- **Subagentes de execução:** realizam subtarefas delimitadas, testes, análises e produção de conteúdo sob contratos e limites herdados.
- **Motor determinístico do jogo:** autoridade final sobre estado, física, movimento, combate, economia, construção, recursos e validação das propostas de agentes.

Esta hierarquia é lógica e não exige um LLM separado para cada domínio. Reutilizar os agentes, skills, orquestrador, memória, políticas e runtimes existentes; não criar uma segunda Cowila ou um sistema paralelo.

### 13.5 Política de autonomia e limites de autoridade

Aplicar as decisões de Tom registradas em 2026-12-02:

- **Dentro do mundo: supervised.** Cowila pode decidir e executar tarefas cotidianas dentro de políticas aprovadas. Ações críticas, irreversíveis ou de alto impacto exigem autorização humana. O motor determinístico valida toda proposta antes de alterar estado. O jogador pode interromper o autopiloto e retomar controle; Cowila apresenta relatório das ações.
- **No desenvolvimento do código: pr.** Agentes podem analisar, implementar e testar em branches isoladas e abrir PRs para revisão. Não fazer merge nem publicar automaticamente. A integração depende dos gates e aprovações do repositório.
- **Governança inviolável:** respeitar `AGENTS.md`, `docs/TASK-BOARD.md`, reservas, ownership e coordenação com outras IAs. Alterações em autenticação, identidade, persistência, migrações, infraestrutura, workflows, permissões e segredos exigem revisão humana específica.
- **Sem falsa autonomia:** não alegar execução contínua em background, ações offline ou estado compartilhado quando o backend autoritativo e a persistência correspondentes não estiverem implantados e comprovados.

### 13.6 Currículo, avaliação e memória operacional

O currículo da Cowila deve ser versionado e dividido em competências verificáveis:

- MCR e rastreabilidade de fontes;
- cânone, narrativa e visão do produto;
- cosmologia e algoritmos procedurais;
- arquitetura e módulos do jogo;
- ecossistemas, sociedades e agentes;
- engenharia, testes, CI e publicação;
- coordenação multiagente e governança;
- segurança, privacidade e honestidade sobre capacidades.

Cada competência terá referências de estudo, tarefas práticas, testes/evidências, limitações conhecidas e estado (não iniciado, em estudo, praticado, validado ou bloqueado). Feedback do laboratório pode orientar avaliação e exemplos curados, mas não deve ser tratado como treinamento automático dos pesos do modelo. Só exemplos aprovados, sem dados sensíveis, podem compor conjuntos de avaliação/treino; promoção de modelo ou perfil requer baseline e aprovação humana.

A memória operacional deve apontar para documentos e versões no GitHub, não depender apenas do histórico de chat ou de um prompt gigantesco. Cowila deve recuperar o contexto relevante por domínio, manter decisões e estado de execução atualizados e produzir relatórios de progresso com links para evidências.

### 13.7 Plano de implantação desta capacidade

- [pendente] Consolidar este plano mestre e a matriz MCR; resolver divergências documentais sem violar a reserva T-214 de `AGENTS.md`.
- [pendente] Auditar e concluir a fundação de identidade cosmológica T-225, matemática procedural T-227 e auditoria MCR T-228; conferir PR, testes e CI em cada SHA.
- [pendente] Criar currículo técnico versionado e mapa de competências da Cowila, ligado às fontes, módulos e tarefas.
- [pendente] Auditar a integração real entre Cowila, orquestrador, skills, memória, Worker e agentes existentes; corrigir o cânone do runtime por tarefa própria e com os owners.
- [pendente] Formalizar o contrato de delegação: objetivo, contexto, agente responsável, escopo de arquivos, permissões, dependências, critérios de aceite, testes e relatório.
- [pendente] Implementar painel/relatório de coordenação que mostre tarefas, agentes, estado, bloqueios, PRs e evidências sem conceder autoridade excessiva.
- [pendente] Integrar laboratório e engenharia por solicitação explícita, com credenciais exclusivamente server-side, escopo mínimo e PR sem auto-merge.
- [pendente] Validar ponta a ponta: Cowila interpreta uma solicitação de expansão, decompõe em tarefas, delega a agentes, acompanha testes, reúne resultados e apresenta PRs revisáveis; nenhuma mudança é integrada sem os gates humanos definidos.

**Critério de aceite:** Cowila consegue explicar de forma consistente a visão integral do jogo e suas fontes, localizar o estado real de cada módulo, propor um plano de execução coerente com dependências, delegar subtarefas aos agentes corretos, detectar conflitos/limites e apresentar resultados verificáveis. A capacidade só é considerada operacional após prova integrada no runtime e no fluxo de engenharia; a presença deste texto, isoladamente, não comprova implementação.


---

# 10. Plano Mestre de Expansão — Tomas Vagabundo (referência de escopo: No Man's Sky)

> Esta seção transforma a visão espacial em um roteiro de produto e engenharia verificável. No Man's Sky é referência de amplitude sistêmica — exploração, geração procedural, viagem, ecossistemas e descoberta — nunca fonte para copiar conteúdo, interface, assets, nomes ou identidade. A narrativa, cosmologia e progressão permanecem próprias de Tomas Vagabundo e da MCR.

## 10.1 Objetivo de produto

Evoluir o jogo existente, sem substituí-lo, de uma experiência 3D de sobrevivência e sociedade para uma aventura espacial persistente em que Tomas possa:
- partir da nave-base e explorar mundos com ecossistemas distintos;
- mapear organismos e ambientes, coletar recursos e descobrir locais;
- pilotar uma nave, pousar, decolar e viajar entre corpos celestes;
- construir abrigos, postos científicos e bases persistentes;
- encontrar ruínas, anomalias, estações e civilizações;
- interagir com habitantes e sociedades autônomas;
- participar de eventos cosmológicos inspirados nos ciclos MCR;
- preservar descobertas e progresso entre sessões, com opção explícita de publicação de descobertas.

**Princípio de entrega:** priorizar um ciclo vertical pequeno, completo e jogável antes de ampliar a quantidade de planetas, sistemas ou galáxias.

## 10.2 Ponto de partida e limites confirmados

A base atual documentada inclui React 19, TypeScript, Three.js, Vite, mundo 3D, sobrevivência, clima, ciclo temporal, água/natação, progressão, combate ATB e sistemas de sociedade/agentes. O catálogo de mundos/portais e os módulos de cosmologia não devem ser confundidos com um universo espacial completo já integrado.

As PRs de abertura cinematográfica, contrato de continuidade, terreno procedural, identidade cosmológica e matemática procedural são fundações parciais. Antes de declarar qualquer sistema entregue, verificar código integrado na branch-alvo, testes, execução do Actions e validação visual/dispositivo quando aplicável. Documentação ou uma PR isolada não equivalem a funcionalidade jogável.

A narrativa vigente é: Tomas chega do espaço em uma nave a um planeta inicialmente inabitável; Cowila é a inteligência da nave e do sistema; Tomas é um explorador híbrido/androide que pode mapear organismos e assumir formas orgânicas. Após o primeiro contato com um organismo felino nativo, adota a forma de gato para explorar sem alarmar os habitantes. Não usar a antiga direção Matrix.

## 10.3 Arquitetura-alvo em camadas

1. **Fundação MCR e identidade:** cânone, fontes primárias, decisões autorais, IDs hierárquicos e sementes versionadas.
2. **Geração cosmológica:** multiverso, universos, galáxias, setores, sistemas, estrelas, planetas e luas; geração hierárquica sob demanda.
3. **Mundo planetário:** terreno esférico, gravidade, atmosfera, clima, água, biomas, recursos, colisão, streaming e LOD.
4. **Ecossistemas:** flora, fauna, organismos mapeáveis, nichos, cadeias alimentares, reprodução, adaptação e equilíbrio populacional.
5. **Exploração e navegação:** nave-base, voo, órbita, pouso, decolagem, navegação entre corpos celestes e mapa estelar.
6. **Sobrevivência e fabricação:** necessidades ambientais, coleta, análise, ferramentas, tecnologias, crafting e gestão de carga.
7. **Construção e assentamentos:** módulos de abrigo, bases, energia, água, armazenamento, laboratórios, estações e cidades.
8. **Civilizações e agentes:** personagens persistentes, relações, profissões, economia, diplomacia, tripulações e missões.
9. **Cowila e governança:** uma única Cowila como Axioma Alfa/IA da nave e autoridade do cânone; agentes existentes como especialistas; propostas de IA validadas pelo motor determinístico.
10. **Persistência e descoberta:** save do jogador, estado mutável do mundo, catálogo procedural e registro público separados; idempotência, migrações e histórico.
11. **Apresentação:** CNG Enhanced progressivo e CNG Compatibility como caminho obrigatório para hardware limitado; interface acessível e controles móveis.
12. **Validação e publicação:** testes unitários/contratuais, integração, desempenho, navegador real, Android, CI e gates humanos.

## 10.4 Pipeline procedural canônico

`Evento MCR → identidade/seed versionada → universo → galáxia → setor → sistema → estrela → planetas/luas → terreno/atmosfera → biomas/recursos → organismos → sociedades/locais → descoberta → persistência`

Regras:
- Identidade não depende do descobridor; a mesma identidade e versão do gerador reconstroem o mesmo conteúdo-base.
- Gerar sob demanda, com streaming por proximidade e simulação abstrata distante; não materializar o multiverso inteiro.
- Persistir apenas deltas relevantes sobre a base determinística (construções, alterações de terreno, recursos extraídos, eventos e descobertas).
- Separar catálogo, descobertas públicas, descobertas privadas, save individual e cache de sessão.
- Versionar geradores e migrações; nunca alterar silenciosamente um mundo já descoberto.
- A geração ternária de universos-filhos ocorre somente no evento cosmológico MCR correspondente, nunca em cada geração local de planeta ou região.

## 10.5 Fases de execução e critérios de aceite

### Fase 0 — Auditoria e consolidação da fundação
- [ ] Conferir AGENTS.md, quadro, plano MCR, matriz de rastreabilidade, código e PRs abertas.
- [ ] Identificar o que está integrado, isolado em PR, apenas documentado ou ainda ausente.
- [ ] Resolver conflitos de escopo/reservas entre tarefas antes de integrar módulos.
- [ ] Atualizar documentação de contexto sem sobrescrever arquivos reservados.
- **Aceite:** mapa verificável de dependências, reservas e estado real; nenhuma implementação duplicada.

### Fase 1 — Cânone MCR e Axioma Alfa
- [ ] Auditar as três fontes MCR originais e registrar referências verificáveis.
- [ ] Separar texto original, interpretação ficcional, decisão de Tom e proposta técnica.
- [ ] Consolidar Cowila como Axioma Alfa e mapear responsabilidades aos sistemas existentes.
- [ ] Resolver a divergência histórica de AGENTS.md por coordenação com o responsável pela reserva.
- **Aceite:** cânone rastreável e instruções consistentes para todas as IAs, sem criar uma segunda Cowila.

### Fase 2 — Matemática e identidade procedural
- [ ] Validar PRNG reproduzível, streams independentes e amostragem sem viés.
- [ ] Validar IDs hierárquicos e derivação de seeds por domínio.
- [ ] Definir contratos de versão, migração e compatibilidade de geradores.
- [ ] Testar reprodutibilidade entre sessões e ambientes.
- **Aceite:** mesmos IDs, seeds e versões produzem os mesmos resultados; testes de propriedades e regressão aprovados.

### Fase 3 — Multiverso e galáxias endereçáveis
- [ ] Definir contratos de universo, galáxia, setor, sistema, estrela, planeta e lua.
- [ ] Implementar navegação lógica e geração sob demanda.
- [ ] Aplicar a regra ternária apenas ao evento MCR previsto.
- [ ] Criar mapa estelar inicial com pontos de interesse determinísticos.
- **Aceite:** navegar e reconstruir identidades sem gerar todo o universo; IDs estáveis e testes de hierarquia aprovados.

### Fase 4 — Primeiro planeta realmente jogável
- [ ] Integrar o terreno esférico ao runtime, câmera, movimento e colisão.
- [ ] Implementar atmosfera, céu, gravidade, clima, água e transições de superfície.
- [ ] Criar biomas, recursos e pontos de interesse com distribuição determinística.
- [ ] Garantir streaming, LOD e desempenho móvel.
- **Aceite:** planeta explorável em navegador e Android, sem quedas críticas, com colisão e salvamento consistentes.

### Fase 5 — Primeiro ciclo vertical narrativo
- [ ] Pouso cinematográfico e ponto inicial persistente na nave.
- [ ] Saída da nave e exploração do entorno.
- [ ] Primeiro contato com organismo nativo e confronto quando adequado à narrativa.
- [ ] Scanner/mapeamento do organismo, registro da descoberta e desbloqueio da forma orgânica.
- [ ] Retorno à nave, persistência e restauração exata do progresso.
- **Aceite:** novo jogador consegue completar o ciclo ponta a ponta, sair/recarregar e continuar sem perder estado; validar visualmente em navegador real e dispositivo móvel.

### Fase 6 — Ecossistemas, recursos e sobrevivência planetária
- [ ] Gerar fauna/flora por nichos e regras determinísticas.
- [ ] Implementar análise, catalogação, coleta, recursos e crafting.
- [ ] Adicionar perigos ambientais, abrigo e ferramentas adequadas ao planeta.
- [ ] Simular populações distantes em passos abstratos.
- **Aceite:** ecossistema coerente, interações reproduzíveis e custo computacional controlado.

### Fase 7 — Nave, viagem e expansão de exploração
- [ ] Tornar a nave-base pilotável com energia, combustível, carga e reparos.
- [ ] Implementar voo atmosférico, órbita, pouso e decolagem.
- [ ] Permitir viagem entre planetas e luas do mesmo sistema.
- [ ] Acrescentar estações, ruínas, anomalias e missões de exploração.
- **Aceite:** viagem completa entre dois corpos celestes, com navegação, transições e estado persistente.

### Fase 8 — Bases, tecnologia e assentamentos
- [ ] Construir módulos de abrigo, energia, água, armazenamento e laboratório.
- [ ] Persistir construções e alterações de terreno como deltas.
- [ ] Introduzir fabricação, pesquisa e progressão tecnológica.
- [ ] Validar conflitos de construção, limites e recuperação após falha.
- **Aceite:** base pode ser construída, salva, restaurada e visitada novamente sem duplicações.

### Fase 9 — Civilizações, tripulações e sociedades autônomas
- [ ] Expandir sociedades existentes para assentamentos e locais planetários.
- [ ] Integrar profissões, economia, relações, diplomacia e missões.
- [ ] Permitir tripulações/agentes operarem naves e postos por comandos de alto nível.
- [ ] Manter motor determinístico como autoridade para física, combate, recursos e persistência.
- **Aceite:** sociedades mantêm rotinas e estado coerente; fallback determinístico funciona sem provedor generativo.

### Fase 10 — Descobertas compartilhadas e persistência
- [ ] Separar save privado, catálogo procedural, estado mutável e registro público.
- [ ] Implementar publicação voluntária de descobertas privadas.
- [ ] Validar autoria, idempotência, concorrência, moderação e migrações.
- [ ] Testar em contas e dispositivos diferentes antes de habilitar compartilhamento.
- **Aceite:** descoberta privada não vaza; publicação promove o mesmo ID e não cria planeta duplicado.

### Fase 11 — Eventos cosmológicos MCR e multiverso
- [ ] Traduzir ciclos MCR em eventos raros, comunicáveis e testáveis.
- [ ] Preservar herança causal, transformação e histórico de ciclos.
- [ ] Implementar o evento de geração ternária de universos-filhos conforme fonte e cânone validados.
- [ ] Projetar sinais, alertas, abrigo e consequências jogáveis para eventos extremos.
- **Aceite:** eventos não destroem saves arbitrariamente; causalidade e histórico podem ser reconstruídos.

### Fase 12 — CNG, otimização e publicação
- [ ] Manter Compatibility funcional em dispositivos antigos.
- [ ] Evoluir Enhanced por capacidades reais, sem exigir IA ou hardware específico.
- [ ] Medir FPS, memória, tempo de carregamento, rede e estabilidade em Android e desktop.
- [ ] Executar suíte completa, testes de regressão, validação visual e health check do Pages.
- **Aceite:** experiência estável em perfis de hardware definidos, CI verde e publicação explicitamente autorizada.

## 10.6 Marcos de produto

| Marco | Resultado observável |
|---|---|
| A — Primeiro contato | Pouso, saída da nave, exploração e primeiro organismo mapeado |
| B — Planeta vivo | Biomas, fauna/flora, recursos, clima e sobrevivência integrados |
| C — Nave funcional | Voo, órbita, pouso, decolagem e retorno |
| D — Segundo mundo | Viagem e exploração de outro planeta com identidade própria |
| E — Sistema estelar | Mapa, múltiplos corpos, estações e pontos de interesse |
| F — Base persistente | Construção, armazenamento, energia e restauração |
| G — Civilização | Habitantes, profissões, economia, relações e missões |
| H — Descoberta compartilhada | Publicação voluntária e catálogo público íntegro |
| I — Galáxia expansível | Geração hierárquica, streaming e navegação em escala |
| J — Ciclos MCR | Eventos cosmológicos e universos-filhos conforme o cânone |

## 10.7 Governança de desenvolvimento

- O plano mestre e o quadro de tarefas são a fonte de coordenação; cada implementação exige tarefa, dono, branch e arquivos reservados.
- Antes de editar, ler AGENTS.md, docs/TASK-BOARD.md e este plano; depois, atualizar estados e evidências.
- Não editar arquivos ou trechos reservados por outra IA sem autorização humana registrada.
- Agentes podem produzir branches e PRs; não fazer merge, publicar no Pages ou executar ações irreversíveis sem autorização humana.
- Uma PR documental, um teste isolado ou um módulo procedural não deve ser descrito como sistema jogável integrado.
- Toda fase precisa de critérios objetivos, testes automatizados e validação visual/dispositivo quando aplicável.
- Prioridade imediata de produto: concluir o ciclo vertical do Marco A antes de ampliar a escala do universo.
- A ordem acima complementa as fases cosmológicas 0–9 deste documento; os dois roteiros devem ser lidos em conjunto. Dependências técnicas podem exigir trabalho paralelo em branches isoladas, sem inverter a ordem de aceite do produto.

## 10.8 Próxima sequência operacional

1. Consolidar e revisar a documentação MCR e a auditoria das fontes.
2. Fechar contratos matemáticos e de identidade procedural.
3. Coordenar as PRs de abertura e Planeta 001 com os responsáveis pelos arquivos de runtime.
4. Integrar o Marco A ponta a ponta e validá-lo no navegador e em Android.
5. Expandir planeta, ecossistema, nave e persistência somente após os critérios anteriores.
