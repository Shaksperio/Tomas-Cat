# Planeta 001 — fundação procedural

**Tarefa:** T-225  
**Branch:** `codex/planet-001-procedural-foundation`  
**Estado:** primeiro módulo de geração implementado em branch; ainda não integrado ao jogo publicado.

## Entrega desta etapa

- Amostragem de superfície esférica por seed determinística.
- Ruído 3D interpolado para continentes, regiões, detalhes e cristas.
- Estimativa determinística de temperatura e umidade e classificação em sete biomas.
- Construção de `THREE.BufferGeometry` esférica com relevo e cores por vértice.
- Metadados de seed, versão do gerador e parâmetros anexados à geometria.
- Testes de repetibilidade, diferenciação entre seeds, limites, biomas e geometria.

## API

- `samplePlanetSurface(seed, direction, options?)`: consulta a elevação e condições ambientais em uma direção normalizada.
- `createPlanetSurfaceGeometry(seed, options?)`: produz a malha esférica colorida para ser adicionada a uma cena Three.js.
- `PLANET_GENERATOR_VERSION`: versão explícita das regras de geração.

## Limites deliberados

Esta entrega ainda **não** implementa um planeta jogável completo. Não há oceanos renderizados, atmosfera, colisão, chunks/LOD, streaming, fauna, recursos, scanner, nave, save ou integração com `GameEngine`. Também não ativa o Arquipélago de Cristal como mundo jogável. Essas etapas exigem tarefas e contratos próprios.

A geometria é criada em resolução limitada e sem dependência de WebGL nos testes. O sistema de geração é separado do renderizador e pode ser usado futuramente por um adaptador de cena.

## Verificação

O workflow da PR deve executar `npm test`, `npm run lint` e `npm run build`. Nenhum resultado será declarado aprovado até a conclusão desses checks no GitHub Actions.
