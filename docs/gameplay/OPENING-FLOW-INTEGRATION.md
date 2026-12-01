# Integração — ciclo jogável da primeira chegada de Tomas

O contrato em `src/game/opening/openingFlow.ts` define a ordem obrigatória da missão inicial. O fluxo principal não depende de vencer um combate.

## Sequência jogável

| Ordem | Evento | Fonte de verdade | Resultado esperado |
|---|---|---|---|
| 1 | `ship_landed` | navegação/spawn | nave e Tomas posicionados no local inicial |
| 2 | `exploration_protocol_started` | Cowila da nave | diagnóstico ambiental e instruções de missão |
| 3 | `ship_exited` | interação/porta da nave | Tomas controlável fora da nave |
| 4 | `organism_observed` | percepção/scanner | organismo nativo identificado por ID estável |
| 5 | `mapping_completed` | scanner/arquivo biológico | dados do organismo catalogados |
| 6 | `form_unlocked` | progressão/save | forma adaptativa liberada de modo persistente |

Depois do desbloqueio, `exploration_started` libera a exploração aberta a partir do local de pouso. Combate é opcional e nunca bloqueia a catalogação biológica.

## Regras de integração

1. O pouso só é confirmado quando a nave e o jogador estão realmente posicionados.
2. Cowila só inicia o protocolo após o pouso; Tomas não sai antes da conclusão do protocolo.
3. O primeiro contato exige que Tomas esteja fora da nave e o organismo tenha sido identificado.
4. O scanner só conclui o mapeamento do mesmo organismo observado.
5. A forma desbloqueada representa adaptação biológica de Tomas; não transfere consciência, memória, personalidade ou identidade do nativo.
6. O organismo nativo permanece vivo no mundo com identidade e estado próprios.
7. O desbloqueio só é anunciado após confirmação do save principal.
8. A cinematografia pode ser pulada, mas nunca concede progresso nem substitui as ações jogáveis.
9. Combate opcional usa apenas o resultado terminal confirmado pelo controlador ATB.

## Estado técnico desta etapa

O módulo de fluxo e o codec versionado são contratos puros com testes. O codec ainda não grava no save principal e não movimenta personagem, nave, câmera, scanner ou modelos 3D. Para concluir o ciclo dentro do jogo, os adaptadores precisam ser conectados aos sistemas reais.

## Pontos de integração que exigem liberação dos responsáveis

- Navegação/spawn e início de missão no motor.
- Interação da porta e controle de Tomas fora da nave.
- Diálogo/áudio e protocolo da Cowila.
- Percepção do organismo e scanner.
- Progressão da forma adaptativa e save principal.
- HUD/objetivos e transições cinematográficas.
