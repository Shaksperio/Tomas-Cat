# Laboratório Real de Treinamento da Cowila

**Rota:** `https://shaksperio.github.io/Tomas-Cat/cowila-lab`

O laboratório mantém a interface no GitHub Pages e usa o Worker Cloudflare `tomas-cowila-ai` para o chat e a avaliação da Cowila.

## Integração Cloudflare

- Endpoint do chat: `https://tomas-cowila-ai.antonyopintor.workers.dev/v1/oracle-chat`.
- O build aceita a variável opcional `VITE_COWILA_LAB_API_URL`; sem ela, usa o endereço público do Worker acima.
- O laboratório envia `POST /v1/oracle-chat` com `mode: "training"` e até dez entradas anteriores.
- O modo de treinamento usa Cloudflare Workers AI (modelo `@cf/meta/llama-3.3-70b-instruct-fp8-fast`) e Gemini 2.5 Flash como alternativa quando configurado.
- O modo de treinamento separa a Cowila do personagem/Oráculo do jogo e não permite comandos de alteração do mundo.
- O Worker restringe CORS à origem `https://shaksperio.github.io` e aplica limite básico de requisições por IP. CORS não substitui autenticação; não envie segredos ou dados sensíveis pelo chat público.
- A conversa, instruções, avaliações e correções permanecem no armazenamento local do navegador. O Worker não grava histórico persistente.

## Recursos GitHub opcionais

O runtime Python no repositório privado `Shaksperio/Cowila-Ia`, executado em GitHub Codespaces, continua separado e pode ser configurado por `VITE_COWILA_API_URL`.

A autenticação GitHub Device Flow é opcional no laboratório e serve para:
- explorar repositórios autorizados;
- consultar o catálogo de conectores;
- usar o agente de desenvolvimento;
- habilitar consentimento de memória SQLite e sincronização de feedback no runtime Codespaces, quando disponível.

O chat e a bateria de avaliação não dependem mais do login GitHub nem do Codespace.

## Jogo e decisões estratégicas

O cliente estratégico do jogo continua usando `VITE_COWILA_API_URL` e o runtime GitHub autenticado para `POST /v1/decisions`. Essa configuração é independente do endpoint do chat do laboratório. O jogo valida as propostas localmente e continua sendo a autoridade para executar tarefas.

## Deploy

O workflow `.github/workflows/deploy-cowila-worker.yml` publica o código de `workers/cowila-ai/` na Cloudflare quando esse diretório muda na branch `main`. Ele requer o secret `CLOUDFLARE_API_TOKEN` com permissão para editar Workers.

O workflow de Pages injeta `VITE_COWILA_LAB_API_URL` no build; é possível sobrescrever o endpoint por meio da variável de repositório `COWILA_LAB_API_URL`.

## Treinamento e privacidade

- Feedback positivo/negativo, correções e aprovação de exemplos são armazenados localmente e podem ser exportados em JSONL.
- Essas avaliações são contexto de sessão e material de curadoria; não alteram automaticamente os pesos do modelo.
- A persistência SQLite do Codespaces é uma função separada, desativada por padrão e disponível apenas quando o runtime GitHub estiver configurado e o usuário der consentimento explícito.
