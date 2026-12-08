# Laboratório Real de Treinamento da Cowila

**Rota:** `https://shaksperio.github.io/Tomas-Cat/cowila-lab`

O laboratório mantém a interface no GitHub Pages e migra a inferência para o runtime Python do repositório privado `Shaksperio/Cowila-Ia`, executado em GitHub Codespaces.

## Backend GitHub-first

- API configurada por `VITE_COWILA_API_URL`, sem endpoint Cloudflare hardcoded.
- Chat: `POST /v1/oracle-chat`, com `mode: training`.
- Provedor: Z.AI GLM-5.3, com chave guardada somente em Codespaces Secrets.
- Autenticação da API: GitHub OAuth Device Flow e allowlist no servidor.
- O cliente estratégico `cowilaAiClient.ts` usa o mesmo token GitHub temporário para `POST /v1/decisions`; o jogo valida as propostas localmente e continua sendo a autoridade para executar tarefas.
- Histórico do laboratório: localStorage do navegador. O backend SQLite recebe conversas apenas depois de consentimento explícito no runtime.
- A conversa envia um `conversation_id` estável para permitir continuidade no SQLite quando o consentimento estiver ativo.
- Não há D1, Cloudflare Workers AI, Firebase Auth como identidade da API, nem Firestore para histórico do laboratório.

## Acesso

1. Faça login no jogo para entrar na área administrativa atual.
2. Abra `/Tomas-Cat/cowila-lab`.
3. O laboratório solicita uma segunda autenticação GitHub por Device Flow.
4. Informe o código em `https://github.com/login/device`.
5. O runtime valida o login GitHub contra `COWILA_ALLOWED_GITHUB_USERS`.

A autenticação Firebase que ainda existe no shell principal do jogo continua sendo usada pelo sistema de conta/saves do jogo. Ela não é enviada ao runtime Cowila e não autentica as chamadas da API. A migração do sistema global de conta e saves do jogo é separada desta migração do Worker.

## Recursos

### Chat ao vivo
- Envia mensagens e até dez entradas anteriores para o runtime GitHub.
- Exibe provedor/modelo reportados pelo runtime e latência medida no navegador.
- Usa GLM-5.3 pelo adaptador Z.AI.

### Avaliação
- Casos exploratórios de retenção contextual, raciocínio, personalidade e honestidade.
- Execução sequencial.
- As respostas permanecem no chat para avaliação humana; não há nota automática independente nesta versão.

### Feedback e treinamento
- Avaliação positiva/negativa por resposta.
- Campo de correção/instrução associado à resposta.
- Aprovação manual de exemplos.
- Exportação JSONL para curadoria.
- Feedback não altera automaticamente pesos do GLM-5.3.

## Persistência e privacidade

- Histórico, instruções e feedback da interface ficam em localStorage, sem sincronização Firestore.
- A API não grava automaticamente mensagens no SQLite. É necessário conceder consentimento pelo contrato `POST /v1/consent`.
- Com consentimento, o runtime usa `PersistentMemory` SQLite no Codespace.
- A persistência SQLite ainda precisa receber o mecanismo de snapshots cifrados A–B antes de ser tratada como backup recuperável.
- Não há exportação automática de dados antigos do Firestore nesta etapa.
- A exportação JSONL é material de curadoria, não treinamento de pesos.

## Operação

O Codespace precisa estar ativo para o chat funcionar. A URL da porta encaminhada pode mudar quando outro Codespace for criado; atualize a variável Actions `COWILA_API_URL` e publique o Pages quando a URL mudar.

O runtime deve validar o token GitHub e a allowlist em todas as rotas privadas. Uma porta privada do Codespaces exige autenticação GitHub na camada de encaminhamento; uma porta pública permite que qualquer pessoa alcance o serviço, por isso só deve ser usada com a autenticação da aplicação configurada e verificada.

O Worker Cloudflare legado permanece ativo durante a transição e não é mais o endpoint escolhido pelo novo código do laboratório. A desativação do legado só ocorre após configuração, integração, validação e aprovação de cutover/rollback.

## Estado desta etapa

O frontend agora aponta para `VITE_COWILA_API_URL`, usa GitHub Device Flow para autenticar a API e remove o acesso Firestore específico do laboratório. Esta alteração foi feita sem executar testes, workflows ou deploy, conforme instrução do proprietário.


A interface oferece um controle explícito para ativar ou retirar o consentimento de memória SQLite. O padrão é desativado; sem consentimento, o chat usa o histórico local enviado pela interface e não grava turnos no banco do Codespace.
