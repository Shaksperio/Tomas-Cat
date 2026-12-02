# Cowila Neural Graphics (CNG) — implementação incremental

## Estado

- [x] T-226 reivindicada em `codex/cowila-neural-graphics`.
- [x] Primeiro módulo puro de classificação de capacidades e resolução de perfis.
- [x] Integrar o perfil Automático ao `THREE.WebGLRenderer` no construtor do motor.
- [x] Habilitar MSAA somente quando o tier permitir, WebGL2 reportar `MAX_SAMPLES > 0` e o DPR respeitar o limite de desempenho.
- [ ] Criar controles de qualidade na interface.
- [ ] Medir desempenho em dispositivos reais e ajustar limiares.

## Arquitetura existente auditada

O jogo cria um único `THREE.WebGLRenderer` diretamente no construtor de `src/game/GameEngine.ts`. O renderer aplica antialiasing apenas quando o perfil permite, o contexto WebGL2 reporta suporte multisample (`MAX_SAMPLES > 0`) e o DPR é no máximo 1,5; o limite evita elevar custo de GPU em telas de densidade muito alta. O loop chama `renderer.render(scene, camera)` diretamente, sem pipeline de pós-processamento identificado nesta auditoria inicial.

O arquivo `src/components/GameCanvas.tsx` instancia o motor e apresenta uma tela de erro quando o WebGL não inicializa. A integração inicial agora consulta o módulo CNG antes de criar o renderer e aplica o perfil Automático a antialiasing, limite de pixel ratio, escala interna e sombras. O loop de renderização e a cena permanecem os mesmos; o caminho convencional continua como fallback.

## Perfis iniciais

| Perfil | Pixel ratio cap | Escala interna | Antialias | Sombras | Atmosfera | Vegetação |
|---|---:|---:|---|---|---|---:|
| Compatibilidade | 1.0 | 0.80 | Não | Não | Mínima | 50% |
| Equilibrado | 1.2 | 0.90 | Não | Sim | Reduzida | 75% |
| Aprimorado | 1.5 | 1.00 | Sim | Sim | Completa | 100% |

Esses valores são parâmetros iniciais de perfil e já são aplicados pelo modo Automático ao criar o renderer; continuam sujeitos a benchmark. A classificação usa WebGL2, renderer de software, memória aproximada quando o navegador a expõe, núcleos lógicos e limite de textura. Ausência de dados não deve, isoladamente, reprovar o aparelho; ausência de WebGL2 ou renderer de software mantém o caminho de Compatibilidade.

## Validação automatizada

- GitHub Actions run #706: testes, TypeScript e build aprovados para o primeiro módulo isolado.
- GitHub Actions run #710: testes, TypeScript e build aprovados após integrar o perfil Automático ao construtor do renderer.
- GitHub Actions run #714 (HEAD `ba9bc83edfd2f4724f95781bc42dea62b6c125d6`): testes, TypeScript e build aprovados. O job `build` concluiu com sucesso; `deploy` e `Post-deploy health check` foram corretamente ignorados por se tratar de uma pull request.
- GitHub Actions run #716 (HEAD `48ca51b8da1f1661cfcad9cd6bd8da58eddd208a`): testes, TypeScript e build aprovados; deploy e health check ignorados por ser PR draft.
- A nova verificação de MSAA possui testes unitários, mas ainda aguarda CI do commit que a introduz.
- Ainda não há benchmark visual ou de desempenho em dispositivos físicos.

### Limite de compatibilidade do motor atual

A versão instalada do Three.js usa `WebGLRenderer` com requisito de WebGL2. Portanto, o perfil CNG Compatibility reduz custo gráfico em aparelhos modestos **que ainda suportam WebGL2**; ele não transforma o renderer atual em WebGL1. Dispositivos sem WebGL2 continuam sem suporte nesta etapa e exigiriam um renderer legado separado ou outra estratégia de fallback, a ser avaliada sem comprometer o motor principal.

## Limites deliberados

- CNG ainda não é DLSS, não contém modelo neural e não promete upscaling temporal, ray tracing ou geração de frames.
- A detecção não usa a marca/modelo do aparelho como única fonte de decisão.
- Pedidos manuais de qualidade não podem ultrapassar a segurança mínima do hardware.
- O módulo não altera saves, física, simulação ou regras do jogo.
- Nenhum recurso gráfico avançado será ativado por padrão antes de integração e testes em dispositivos reais.

## Próximas etapas

1. Introduzir controles de modo (Automático, Qualidade Máxima, Equilibrado e Compatibilidade) em componente isolado, coordenando a integração com os arquivos de interface que estiverem reservados por outras tarefas.
2. Medir FPS/frametime, memória, estabilidade e consumo em PC, Android moderno e Android antigo.
3. Ajustar limiares com dados reais.
4. Só então habilitar pós-processamento e técnicas de reconstrução adicionais, cada uma com detecção de suporte e fallback.
