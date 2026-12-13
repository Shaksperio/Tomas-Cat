# Contrato de matemática procedural determinística — T-227

**Estado:** primeira implementação isolada; integração ao gerador de mundos ainda pendente.  
**Módulo:** `src/game/worlds/proceduralRandom.ts`  
**Testes:** `src/game/worlds/proceduralRandom.test.ts`

## Objetivo

Fornecer fluxos pseudoaleatórios reproduzíveis para que módulos distintos do futuro gerador possam calcular propriedades procedurais sem depender de `Math.random()`, relógio, ordem de carregamento ou estado global.

## Contrato

- Entrada: seed hexadecimal de 128 bits produzida pelo descritor de geração cosmológica.
- PRNG: `xorshift128+`, com estado unsigned de 128 bits (dois registradores de 64 bits).
- `nextUint64()`: inteiro de 64 bits.
- `nextFloat()`: número em `[0, 1)`, usando 53 bits superiores.
- `nextInt(min, maxExclusive)`: inteiro no intervalo semiaberto, com rejeição para evitar viés de módulo.
- `fork(label)`: deriva um fluxo estável e independente por domínio, sem consumir o fluxo pai.
- Labels e seeds são normalizados/validados; o fluxo não usa estado global.

## Uso esperado

Um descritor cosmológico fornece a seed-base. O gerador divide os domínios por rótulos estáveis:

```ts
const root = new ProceduralRandom(descriptor.seed);
const terrainRandom = root.fork('terrain');
const climateRandom = root.fork('climate');
const floraRandom = root.fork('flora');
```

Assim, adicionar uma nova chamada aleatória à geração de flora não desloca a sequência usada pelo terreno ou clima. Os nomes dos domínios passam a fazer parte do contrato de compatibilidade e não devem ser renomeados sem versionar o gerador.

## Relação com a MCR

Este módulo implementa somente uma ferramenta matemática de reprodutibilidade. Ele **não** define:
- leis de gravidade atrativa/repulsiva;
- equações de contração, transição/*bounce*, expansão ou reciclagem;
- parâmetros de estabilidade de universos;
- Super Blast, sete fases causais ou geração de três universos-filhos;
- distribuição física de galáxias, estrelas ou planetas.

Esses elementos permanecem subordinados à especificação MCR consolidada, à matriz de rastreabilidade e à conferência dos documentos originais. A geração ternária será um evento cosmológico explícito, nunca um efeito colateral do PRNG ou de uma chamada comum de geração.

## Limites e segurança

- xorshift128+ e FNV-1a são determinísticos, mas **não criptográficos**.
- Não usar para segredos, tokens, autenticação, sorteios financeiros ou prova de integridade.
- A seed não substitui identidade permanente, versão do gerador ou registro de alterações do jogador.
- O algoritmo e os rótulos de domínio precisam permanecer estáveis dentro de cada versão publicada.

## Critérios de validação

- Sequências iguais para a mesma seed.
- Streams derivados iguais para o mesmo rótulo e independentes entre domínios.
- Valores float e inteiro dentro dos intervalos contratados.
- Rejeição de seeds, limites e labels inválidos.
- Testes executados no CI do repositório antes de integração.
