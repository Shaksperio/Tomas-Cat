# Cowila AI — Tomas Vagabundo

Worker Cloudflare usado pelo chat e pela avaliação do Laboratório da Cowila, além das decisões estratégicas do jogo.

## Rotas

- `POST /v1/oracle-chat`: conversa. Envie `mode: "training"` para usar a identidade de treinamento independente do jogo; sem esse campo, usa o modo Oráculo do jogo.
- `POST /v1/decisions`: recomenda tarefas para os agentes da sociedade; o motor do jogo valida e executa as propostas.
- `OPTIONS`: preflight CORS para `https://shaksperio.github.io`.

## Deploy

O workflow `.github/workflows/deploy-cowila-worker.yml` publica automaticamente alterações em `workers/cowila-ai/**` na branch `main`.

Requer o secret `CLOUDFLARE_API_TOKEN` no repositório GitHub com permissão para editar Workers. O binding `AI` usa Cloudflare Workers AI. O secret opcional `GEMINI_API_KEY` habilita Gemini 2.5 Flash como alternativa.

## Segurança e limites

O Worker restringe CORS à origem do GitHub Pages, valida o tamanho das mensagens e aplica limites básicos por IP em memória do isolate. CORS não é autenticação e não impede chamadas fora do navegador. Não envie segredos, tokens ou dados pessoais sensíveis ao chat. Para tráfego público de maior escala, adote autenticação e rate limiting persistente.

O modo de treinamento não executa comandos do jogo nem altera o estado da simulação. O histórico, as instruções e o feedback do laboratório ficam no navegador; o Worker não persiste conversas.
