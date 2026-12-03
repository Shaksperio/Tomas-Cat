# Auditoria documental das fontes MCR

**Estado:** leitura do texto extraído concluída em nível de triagem; conferência visual das páginas e auditoria matemática integral ainda pendentes.  
**Data:** 2026-12-02  
**Tarefa:** T-228  
**Branch:** `codex/mcr-source-audit`

## 1. Objetivo e regra de evidência

Esta auditoria identifica o que as três fontes autorais efetivamente descrevem antes de transformar conceitos cosmológicos em regras executáveis do jogo. A MCR é tratada como base conceitual autoral do universo ficcional, não como consenso científico estabelecido.

O texto abaixo foi lido a partir do artefato de extração do GitHub Actions. Como o OCR pode conter erros e a extração do DOCX não preserva paginação física, citações e fórmulas críticas ainda exigem conferência no documento original. Nenhuma equação foi recalculada ou validada independentemente nesta etapa.

## 2. Fontes e artefato efetivamente inspecionados

A árvore Git recursiva da branch `codex/mcr-document-extraction`, conferida no commit `b9a07e43b0121443e752ec0a963aa766aabccefa`, contém os dois PDFs abaixo. **O DOCX da 2ª edição não aparece naquela branch de extração**, mas uma verificação posterior da árvore de `main` confirmou que o original está versionado em `docs/M.C.R (2° Edição).docx` (blob `2b6c716a0443c77315758c255fb3fa0e1a06a2f0`, 6.925.424 bytes); ele também aparece na branch `codex/mcr-cosmology-master-plan`. Portanto, não é necessário solicitar novamente o arquivo: a auditoria textual anterior continua baseada no artefato extraído, e a conferência visual do DOCX original ainda precisa ser executada.

| Fonte | Evidência disponível | Observação |
|---|---|---|
| `docs/Cosmovisão MCR.pdf` | PDF versionado (3.381.598 bytes); páginas extraídas 19–22 e outras seções matemáticas | Texto extraído; alguns trechos iniciais foram OCR. Conferência visual ainda pendente |
| `M.C.R (2° Edição).docx` | Texto extraído no artefato do workflow; arquivo DOCX ausente na árvore da branch verificada | Sem paginação física preservada; obter e versionar/inspecionar o original antes de validar citações |
| `docs/MCR Upgrade 3.pdf` | PDF versionado (6.976.251 bytes); páginas extraídas 13–16 e seções axiomáticas posteriores | Texto extraído; páginas iniciais incluem OCR. Conferência visual ainda pendente |

O workflow `Extract MCR source documents` produziu o artefato `mcr-extracted-text`, execução **46261660187**, artefato **15309839312**. O ZIP foi baixado e inspecionado na execução anterior; contém três arquivos Markdown (812.839 bytes descompactados). O artefato comprova a disponibilidade do texto extraído, mas não substitui os originais para conferência visual de fórmulas, diagramas, paginação e contexto.

## 3. Achados com localização na fonte

### 3.1 Cosmovisão MCR

- **Ciclo e mecanismo de bounce:** a apresentação e o resumo das seções descrevem contração, bounce repulsivo, expansão acelerada e retorno à contração. O texto associa o mecanismo repulsivo à torsão/spin fermiônico no enquadramento Einstein–Cartan. Referência: `Cosmovisão MCR.pdf`, páginas extraídas 19–22 (seções de introdução, fundamentos matemáticos, axiomas e equações modificadas).
- **Alfa-Axioma e Meta-Axioma:** o resumo dos axiomas apresenta A como imperatividade da existência eterna e M' como reciclagem perpétua. Também menciona arquitetura de equilíbrio triádico como axioma derivado, descrita como três setores equilibrados. Referência: página extraída 20.
- **Equações reproduzidas na síntese:** na página extraída 20 aparecem as equações modificadas \((\dot a/a)^2 = (8\pi G/3)\rho - kc^2/a^2 - (\alpha n^2)/3\) e \(\ddot a/a = -(4\pi G/3)(\rho+3p/c^2)+\beta n^2\). A página 21 associa o equilíbrio triádico a uma função de Lyapunov decrescente e a ciclos quase-periódicos. Esta auditoria apenas transcreve o que aparece no texto extraído; não valida dimensões, definições de \(\alpha\), \(\beta\), \(n\), condições iniciais ou a prova matemática.
- **Atenção à interpretação:** “três setores equilibrados” e “equilíbrio triádico” não bastam para provar que todo evento de renascimento divide um universo em exatamente três universos-filhos. A identidade dos setores e sua relação com a GTC aparecem de modo mais explícito no Upgrade 3 e ainda precisam ser conciliadas.

#### 3.1.1 Conciliação algébrica pendente dentro da própria Cosmovisão

Além da síntese das páginas extraídas 20–21, as páginas 69–70 apresentam outra forma das equações:
- \\(\\dot a^2+k = \\frac{1}{3\\kappa}(\\epsilon-\\alpha n^2)a^2\\);
- \\(\\dot a^2+2a\\ddot a+k=-\\kappa(p+\\alpha n^2)a^2\\);
- \\(\\kappa=8\\pi G\\) e \\(\\alpha=9/(16\\kappa)>0\\), seguidas por uma lei de conservação modificada e expressões para \\(a(T)\\), \\(T_{cr}\\) e \\(a_{cr}\\).

A síntese da página 20 usa outra normalização/notação, incluindo \\(\\beta n^2\\) na equação de aceleração; já a página 70 descreve \\(\\alpha n^2\\) como pressão negativa efetiva. A extração textual, por si só, não demonstra a equivalência entre as apresentações nem resolve as convenções de sinal e as dimensões dos coeficientes. Isso deve ser tratado como uma pendência algébrica explícita, não como prova de erro ou equivalência. Nenhuma dessas expressões deve virar constante ou regra do motor antes da conciliação e conferência visual das fórmulas originais.

### 3.2 M.C.R (2° Edição)

- A apresentação descreve um multiverso cíclico com gravidade atrativa e repulsiva, reciclagem e Super Buracos Brancos como origem de universos-filhos. O próprio prefácio caracteriza a obra como hipótese autoral e especulativa, não como verdade científica reconhecida.
- A seção **6.5 — Integração com o Modelo do Multiverso Cíclico Repulsivo (MCR)** relaciona ERP, Universos-Fonte e Super Buracos Brancos a um espaço de configurações finito associado à proposta de Hawking. Também descreve diversidade por variações paramétricas finitas e heranças gravitacionais/energéticas/estruturais.
- **Capítulo 25 — Super Blast: O Evento Primordial do Universo-Fonte** trata o Super Blast inaugural como possibilidade opcional: distingue Super Blast (evento único, se necessário), ERP (evento cíclico subsequente) e Big Bang (efeito local); apresenta cenários com e sem Super Blast inaugural; e afirma que a MCR básica permanece agnóstica e não depende desse evento para funcionar. A síntese do capítulo reafirma expressamente essa distinção e chama o capítulo de apêndice opcional. Isso difere do Upgrade 3, que usa Super Blast/SB como evento recorrente no final de cada ciclo e identifica o SB com a Explosão Repulsiva Primordial (ERP).
- **Novos conceitos não localizados na extração da 2ª edição:** buscas textuais pelo nome/sigla não localizaram Geração de Trios Cíclicos (GTC), Vetor de Assimetria, Matriz de Separação, Big Bang Ternário, Sete Fases Causais ou os nomes Alfa-Axioma/Beta-Axioma/Meta-Axioma. Esses conceitos aparecem explicitamente no Upgrade 3. Como a extração DOCX não preserva todos os aspectos visuais/estruturais, registrar como “não localizados no texto extraído”, não como prova absoluta de inexistência em qualquer versão ou diagrama.
- Referências: seção 6.5 e capítulo 25 (incluindo subseções 25.2–25.8) e trechos introdutórios da obra. O extrator DOCX não preservou número de página; as referências devem permanecer por seção até conferência no arquivo original.

### 3.3 MCR Upgrade 3

- **Sete fases causais:** páginas extraídas 13–16 enumeram Fase 0 (plano axiomático atemporal), Fase I (falha do sistema B e correção para B'), Fase II (estruturação universal), Fase III (reciclagem/transmutação), Fase IV (limiar/contração), Fase V (Super Blast) e Fase VI (geração e continuidade).
- **Geração ternária:** página extraída 13 descreve o sistema B original como binário, com dois Super Blasts gêmeos sem vetor de assimetria, levando a colisão. A correção B' institui Geração de Trios Cíclicos (GTC).
- **Estrutura de três universos:** páginas extraídas 14–16 descrevem Big Bang Ternário com três Centros de Estruturação Primordial em configuração triangular e, na Fase VI, divisão da energia do SB em três Universos-Filhos (U1, U2, U3) ao longo do Vetor de Assimetria, com trajetórias designadas e passagem pela Matriz de Separação.
- **Papéis axiomáticos:** páginas extraídas 13–18 atribuem ao A a sustentação atemporal e correção do sistema; ao M' a dinâmica cíclica/ativação repulsiva; e ao B' a regra de GTC e a assimetria protetora. Seções posteriores do documento detalham estes papéis.
- **Distinção entre GTC e BBT:** a página 18 define GTC como a divisão do SB em três Universos-Filhos (U1, U2, U3). Já as páginas 14 e 127 descrevem o BBT como o nascimento de um único universo com três Centros de Estruturação Primordial (CEPs). A página 127 explicita que o BBT cria um único Universo-Filho U por meio de três focos de injeção. A relação hierárquica entre o evento multiversal GTC e a estrutura interna de cada universo-filho precisa ser fixada; não tratar os três CEPs como sinônimo dos três universos-filhos.
- **Nomenclatura do Meta-Axioma:** o texto alterna M' como Meta-Axioma e M' como Meta-Axioma Corrigido em seções posteriores (por exemplo, páginas 17 e 128–132). Confirmar se a correção é apenas atualização de nomenclatura ou se há distinção formal entre M e M'.
- **Limite da evidência:** a descrição é conceitual e estrutural. O texto consultado não fornece, nesses trechos, coordenadas numéricas, ângulos, distâncias, velocidades, distribuição probabilística ou uma métrica espacial operacional para posicionar U1/U2/U3.

## 4. Diferenças entre versões e questões ainda abertas

1. **Evolução do modelo:** a Cosmovisão resume A e M' e menciona equilíbrio triádico derivado; a extração da 2ª edição não contém ocorrências localizadas de GTC, Vetor de Assimetria, Matriz de Separação, BBT ou da nomenclatura A/B/M; o Upgrade 3 explicita o sistema B binário, sua correção para B' e a GTC. A documentação do jogo deve representar essa evolução sem projetar retrospectivamente B' sobre versões anteriores.
2. **Escopo do ternário:** o Upgrade 3 associa GTC à Fase VI do ciclo descrito. Não está demonstrado que toda geração local de sistemas estelares, planetas ou luas tenha natureza ternária. A GTC é uma regra cosmológica de universo-filho, não um algoritmo para triplicar objetos do jogo.
3. **Geometria:** configuração triangular e Vetor de Assimetria estão nomeados; ainda faltam parâmetros e uma definição geométrica quantitativa validada. Não escolher coordenadas físicas, ângulos ou distâncias arbitrárias.
4. **Super Blast inaugural versus SB/ERP recorrente:** a 2ª edição (capítulo 25) distingue Super Blast inaugural opcional, ERP cíclica e Big Bang local; o Upgrade 3 passa a usar SB como evento recorrente da Fase V e o identifica com a ERP, conectando-o à GTC na Fase VI. Isso pode representar evolução deliberada do modelo, mas o cânone do jogo precisa declarar explicitamente se a nomenclatura antiga foi substituída, se o SB inaugural continua sendo um evento separado e qual evento cria cada nível de universo.
5. **GTC versus BBT:** GTC descreve três universos-filhos; BBT descreve um universo-filho com três CEPs. A hipótese de que cada um dos três universos-filhos tenha sua própria estrutura interna de três CEPs é uma possível leitura hierárquica, mas não deve ser adotada sem confirmação textual/autoral.
6. **Notação M/M' e B/B':** o Upgrade 3 descreve a emanação inicial de M e B, a falha de B e a correção para B'; depois atribui ao M' a operação do ciclo, mas em trechos posteriores chama M' de Meta-Axioma Corrigido. Falta uma tabela canônica de estados, nomes, símbolos e momento de transição.
7. **Espaço de configurações finito:** a 2ª edição relaciona o MCR ao espaço finito de configurações de Hawking; falta determinar com precisão como isso se combina com a linguagem de ciclos eternos e com a GTC do Upgrade 3.
8. **Equações:** a Cosmovisão contém fórmulas e parâmetros associados a Einstein–Cartan. Esta triagem não verificou consistência algébrica, unidades, condições de contorno nem compatibilidade entre versões. Não converter valores em constantes do jogo.
9. **Terminologia:** Super Blast, Explosão Repulsiva Primordial, Super Buraco Branco Cósmico, Universos-Fonte e Universos-Filhos devem ter definições canônicas e relações versionadas antes de entrarem no catálogo/runtime.

### 4.1 Glossário comparativo preliminar

| Termo | Sentido encontrado | Fonte/estado |
|---|---|---|
| **A — Alfa-Axioma** | Potencial puro/sustentação atemporal; intervém para corrigir a falha do sistema B | Upgrade 3, páginas extraídas 13 e 17; não localizado pelo nome na extração da 2ª edição |
| **M / M' — Meta-Axioma** | M aparece como princípio original; M' rege dinâmica e reciclagem cíclica e aciona a inversão repulsiva | Upgrade 3, páginas extraídas 13, 17 e 128–132; uso de “corrigido” para M' precisa ser confirmado |
| **B / B' — Beta-Axioma** | B é o sistema binário inicial; B' é a lei corrigida que impõe GTC e vetor de assimetria | Upgrade 3, páginas extraídas 13 e 17; não localizado pelo nome na extração da 2ª edição |
| **VE — Vazio Eterno** | Resultado da colisão dos dois SBs no sistema B primitivo; gatilho para intervenção de A | Upgrade 3, página extraída 13 |
| **SB — Super Blast** | 2ª edição: possível evento inaugural único; Upgrade 3: evento recorrente após o colapso do universo | Evolução semântica entre versões; não consolidar em uma única definição sem decisão autoral |
| **ERP — Explosão Repulsiva Primordial** | 2ª edição: ejeção cíclica distinta do SB inaugural; Upgrade 3: o próprio SB é descrito como ERP | M.C.R 2ª edição, cap. 25; Upgrade 3, páginas extraídas 15 e 18 |
| **SBBC — Super Buraco Branco Cósmico** | Estado/objeto de colapso crítico que, ao atingir o limiar indicado, se transmuta no SB | Upgrade 3, páginas extraídas 15 e 132; confirmar compatibilidade com a terminologia da 2ª edição |
| **GTC — Geração de Trios Cíclicos** | Evento/regra que gera três Universos-Filhos U1, U2 e U3 com trajetórias assimétricas | Upgrade 3, páginas extraídas 16 e 18 |
| **BBT — Big Bang Ternário** | Nascimento de um Universo-Filho por três focos/CEPs internos | Upgrade 3, páginas extraídas 14 e 127; distinto de GTC até confirmação de hierarquia |
| **CEP — Centro de Estruturação Primordial** | Um dos três focos que organizam a estrutura inicial dentro de um Universo-Filho | Upgrade 3, páginas extraídas 14 e 127 |
| **Matriz de Separação** | Buffer/domínio de não-espaço-tempo que mantém separados os universos-filhos | Upgrade 3, páginas extraídas 18 e 125–126 |

Este glossário registra o vocabulário das fontes, não declara que os mecanismos sejam fenômenos físicos demonstrados nem fecha as ambiguidades entre versões.

## 5. Consequências de engenharia para Tomas Vagabundo

- O modelo de dados deve separar **cosmologia multiversal** (universos-filhos e relações causais) de **estrutura interna de um universo** (galáxias, sistemas, estrelas, planetas e luas).
- A identidade hierárquica técnica da T-225 e o PRNG determinístico da T-227 são infraestrutura de endereçamento/reprodutibilidade; não são, por si, representação das leis MCR.
- A GTC deve ser modelada como evento cosmológico versionado, com três entidades-filhas relacionadas ao evento e ao vetor de assimetria. Não usar simplesmente `fork(3)` como substituto do modelo causal.
- A geometria triangular pode ser registrada como restrição qualitativa do contrato, mas sua instanciação em coordenadas fica bloqueada até que a fonte defina ou o design do jogo aprove explicitamente um modelo geométrico, identificado como abstração de gameplay e não como equação original.
- A geração procedural de galáxias e sistemas dentro de cada universo pode avançar em camada independente, desde que não alegue derivar uma distribuição física MCR ainda não especificada.
- Toda regra implementada deve apontar para fonte, seção/página, versão do conceito e classificação: textual explícita, interpretação de design ou hipótese técnica.

## 6. Matriz preliminar de rastreabilidade

| ID | Conceito | Fonte/localização | Estado | Decisão técnica |
|---|---|---|---|---|
| MCR-01 | Contração → bounce repulsivo → expansão | Cosmovisão, páginas extraídas 19–22 | Texto localizado; fórmulas transcritas, não auditadas | Não codificar constantes físicas ainda |
| MCR-01a | Equações modificadas de Friedmann com termos de torsão \(\alpha n^2\) e \(\beta n^2\) | Cosmovisão, página extraída 20 | Equações localizadas na síntese; unidades e derivação pendentes | Preservar símbolos como texto de fonte; não atribuir valores nem converter em constantes do jogo |
| MCR-02 | A como sustentação da existência; M' como reciclagem perpétua | Cosmovisão, página extraída 20 | Texto localizado | Registrar como conceitos axiomáticos versionados |
| MCR-03 | Sistema B binário falha por colisão; B' corrige com GTC | Upgrade 3, página extraída 13 | Texto explícito | Modelar evolução B → B' como história causal |
| MCR-04 | Três CEPs em configuração triangular | Upgrade 3, página extraída 14 | Texto explícito, sem parâmetros geométricos | Restrição qualitativa; coordenadas pendentes |
| MCR-05 | SB gera U1/U2/U3 ao longo do Vetor de Assimetria | Upgrade 3, páginas extraídas 15–16 | Texto explícito, sem métrica quantitativa | Evento cosmológico com três filhos; sem posições numéricas |
| MCR-06 | Espaço de configurações finito e heranças entre universos | M.C.R 2ª edição, seção 6.5 | Texto localizado; relação exata com GTC ainda aberta | Não assumir cardinalidade ou algoritmo de seleção |
| MCR-07 | Sete fases causais (0–VI) | Upgrade 3, páginas extraídas 13–16 | Texto explícito | Máquina de estados conceitual candidata; validar transições completas |
| MCR-08 | Distribuição espacial de galáxias/sistemas dentro de cada universo | Nenhuma regra quantitativa localizada nos trechos auditados | Não especificado | Pode ser design procedural independente, com rótulo de abstração |
| MCR-09 | Super Blast inaugural opcional vs ERP cíclica na 2ª edição; SB/ERP cíclico no Upgrade 3 | M.C.R 2ª edição, cap. 25, subseções 25.2–25.8; Upgrade 3, páginas extraídas 15–16 | Evolução terminológica/causal identificada; cânone do jogo ainda não decidido | Versionar a regra; não fundir SB, ERP e Big Bang silenciosamente |
| MCR-10 | GTC com três universos-filhos versus BBT com um universo-filho e três CEPs | Upgrade 3, páginas extraídas 14, 18 e 127 | Ambiguidade hierárquica localizada | Modelar GTC e BBT como conceitos distintos até confirmação da relação |
| MCR-11 | M/M' e B/B' e status de correção | Upgrade 3, páginas extraídas 13, 17 e 128–132 | Notação parcialmente ambígua | Criar glossário versionado antes de codificar axiomas |
| MCR-12 | GTC, BBT, Vetor de Assimetria e Matriz de Separação não localizados na extração da 2ª edição | Busca textual no `M.C.R (2° Edição).md` extraído; conceitos explícitos no Upgrade 3 | Evolução conceitual provável; ausência limitada ao texto extraído | Tratar esses mecanismos como introduzidos/formalizados no Upgrade 3 até confirmação autoral
| MCR-01b | Formas alternativas das equações de Friedmann, lei de conservação e solução em temperatura | Cosmovisão, páginas extraídas 20–21 e 69–70 | Notação, sinais, unidades e equivalência interna ainda não conciliados | Auditoria algébrica/dimensional antes de qualquer implementação |


## 7. Próxima etapa

1. Conferir visualmente as páginas citadas nos PDFs, especialmente equações e diagramas.
2. Ler integralmente as seções axiomáticas e de GTC do Upgrade 3 e cruzar com os capítulos correspondentes da 2ª edição.
3. Solicitar/registrar decisão autoral sobre: SB inaugural opcional versus SB cíclico; relação GTC/BBT; e notação M/M'/B/B'.
4. Fechar um glossário canônico e uma matriz de decisões aprovada.
5. Especificar separadamente: (a) grafo causal de universos, (b) geometria/endereçamento multiversal, (c) geração procedural interna de galáxias e sistemas.
6. Só então criar contratos de coordenadas e distribuição. Até lá, não inserir leis físicas MCR inventadas no código.
