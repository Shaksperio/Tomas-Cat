# Contrato de identidade cosmológica — T-225

**Estado:** primeiro contrato técnico, isolado e ainda não integrado ao runtime.  
**Módulo:** `src/game/worlds/cosmologyIdentity.ts`  
**Testes:** `src/game/worlds/cosmologyIdentity.test.ts`

## Objetivo

Fornecer endereços lógicos estáveis para conteúdo procedural do Mundo Virtual. O mesmo endereço deve identificar o mesmo objeto independentemente da versão do gerador. A seed de geração é derivada separadamente, com a versão explícita do gerador.

## Hierarquia suportada

`universe → galaxy → system → star → planet → moon`

Cada filho é identificado pelo endereço do pai, pelo tipo e por um segmento local (`slot`). Os segmentos são ASCII minúsculos, limitados e validados, para evitar diferenças de normalização entre ambientes.

## Separação entre identidade e geração

- **ID:** representa identidade lógica e não muda quando o algoritmo de geração evolui.
- **Versão do gerador:** identifica o contrato de geração usado para reconstruir o conteúdo.
- **Seed:** hash FNV-1a de 128 bits sobre namespace, versão do gerador e ID. A mesma tripla produz a mesma seed. É um hash determinístico não criptográfico; não serve como segredo, assinatura ou prova de integridade.
- Uma nova versão do gerador pode produzir outra seed sem alterar a identidade do objeto.

## Limites deliberados desta entrega

- Não calcula coordenadas espaciais nem distâncias.
- Não gera planetas, biomas, estrelas ou cenas.
- Não implementa catálogo global, cache, streaming, saves ou multiplayer.
- Não codifica equações ou parâmetros físicos da MCR.
- Não implementa Super Blast, genealogia de ciclos ou criação ternária de universos-filhos.
- Não substitui `worldCatalog.ts`, `portalWorlds.ts` ou os IDs de mundos legados.

## Próximos critérios antes da integração

1. Validar a semântica de IDs e seeds com a especificação cosmológica consolidada.
2. Definir coordenadas e limites numéricos sem conflitar com a identidade estável.
3. Acrescentar testes de propriedades e vetores de compatibilidade entre navegador e Node.
4. Definir migração e persistência antes de associar IDs aos saves dos jogadores.
5. Integrar somente por tarefa e PR próprias, preservando o mundo legado.
