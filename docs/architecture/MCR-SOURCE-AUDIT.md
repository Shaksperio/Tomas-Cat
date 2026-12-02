# Auditoria documental das fontes MCR

**Estado:** inventário inicial; análise integral das fontes ainda pendente.  
**Data:** 2026-12-02  
**Tarefa:** T-228  
**Branch:** `codex/mcr-source-audit`

## 1. Objetivo e regra de evidência

Este relatório prepara a validação das três fontes autorais MCR antes de transformar conceitos cosmológicos em regras executáveis do jogo. Não trata a MCR como consenso científico: ela é a base conceitual autoral da ficção cosmológica de Tomas Vagabundo.

Uma afirmação só poderá ser marcada como **confirmada na fonte** quando houver referência verificável ao documento e à página (PDF) ou seção/parágrafo/tabela (DOCX). Resumos de conversas, notas secundárias e descrições de planos são pistas de pesquisa, não substitutos da fonte primária.

## 2. Inventário localizado no repositório

Na branch `codex/mcr-document-extraction`, o workflow `.github/workflows/extract-mcr-documents.yml` e a árvore do GitHub confirmam a presença destes documentos:

| Fonte | Caminho | Estado de acesso nesta auditoria |
|---|---|---|
| Cosmovisão MCR | `docs/Cosmovisão MCR.pdf` | PDF versionado; conteúdo binário não foi inspecionado nesta etapa |
| M.C.R (2° Edição) | `docs/M.C.R (2° Edição).docx` | DOCX versionado; conteúdo binário não foi inspecionado nesta etapa |
| MCR Upgrade 3 | `docs/MCR Upgrade 3.pdf` | PDF versionado; conteúdo binário não foi inspecionado nesta etapa |

O workflow `Extract MCR source documents` extrai texto dos dois PDFs com PyMuPDF e OCR português/inglês quando necessário, e extrai parágrafos e tabelas do DOCX. O artefato `mcr-extracted-text` da execução **46261660187** foi localizado via API do GitHub, criado em 2026-11-29 e com expiração informada para **2026-12-06**. A ferramenta GitHub disponível nesta sessão expôs os metadados do artefato, mas não o conteúdo do ZIP; portanto, o texto extraído ainda precisa ser aberto e analisado.

## 3. Pistas secundárias que precisam ser verificadas

Um arquivo secundário de notas recuperado na Biblioteca descreve, como possíveis conceitos das fontes:

- gravidade atrativa e repulsiva;
- contração e bounce;
- reciclagem de matéria/energia e herança entre ciclos;
- uma hierarquia chamada Trindade Causal (Alfa-Axioma, Meta-Axioma e Beta-Axioma);
- sete fases causais;
- geração de três universos-filhos associada ao Super Blast;
- uma geometria assimétrica para esses universos.

**Nenhum item desta lista está confirmado por esta auditoria nas páginas originais.** Não converter esses itens em equações, constantes, geometrias, probabilidades, regras de geração ou comportamento de runtime com base apenas nesse resumo.

## 4. Divergências e perguntas de validação

A análise das fontes deverá responder, com citação de página/seção:

1. O multiverso é finito em número de configurações, infinito em duração de ciclos, ou ambos em sentidos diferentes?
2. A geração ternária é obrigatória em toda ocorrência de Super Blast ou há condições/limites explícitos?
3. Como cada fonte define a relação entre Alfa-Axioma, Meta-Axioma e Beta-Axioma? A terminologia e as responsabilidades mudam entre edições?
4. Qual é a definição formal de gravidade dual, contração, bounce, reciclagem e herança causal?
5. A geometria assimétrica dos universos-filhos é descrita matematicamente ou apenas conceitualmente?
6. Quais fórmulas, parâmetros e condições são explícitos nas fontes e quais são exemplos, hipóteses ou especulações?
7. Existem contradições entre as três fontes ou revisões que indiquem substituição de uma regra antiga por outra?

## 5. Regras de implementação até a auditoria ser aprovada

- A identidade hierárquica técnica já implementada não representa por si só a ontologia física do MCR.
- O PRNG determinístico da T-227 fornece reprodutibilidade computacional, não leis físicas.
- Não escolher sistema de coordenadas físico, métrica, topologia, distribuição espacial, escala de distâncias ou geometria dos universos-filhos antes da rastreabilidade documental.
- Não implementar eventos de Super Blast ou ramificação ternária como simples `fork(3)`; a estrutura deve refletir exatamente as condições e relações que forem confirmadas.
- Separar explicitamente: **conceito autoral**, **interpretação de design do jogo**, **algoritmo computacional** e **apresentação visual**.
- Toda regra implementada deverá apontar para a linha da matriz de rastreabilidade e para sua fonte primária.

## 6. Próxima ação

Recuperar e inspecionar o artefato `mcr-extracted-text` da execução 46261660187 enquanto ainda está disponível; confrontar o texto extraído com páginas dos PDFs em pontos críticos; preencher uma matriz com fonte, localização, citação curta, interpretação, grau de certeza e decisão de implementação. Só então propor o contrato de coordenadas e distribuição cosmológica.
