# Tomas Vagabundo

> **Para IAs e colaboradores:** antes de qualquer trabalho, leia [`AGENTS.md`](./AGENTS.md), [`docs/TASK-BOARD.md`](./docs/TASK-BOARD.md) e o [Plano Mestre MCR e de Expansão](./docs/architecture/MCR-COSMOLOGY-MASTER-PLAN.md). O plano mestre reúne o cânone Mundo Virtual, Cowila/Axioma Alfa, a base MCR e o roteiro de expansão espacial inspirado em No Man's Sky (sem copiar sua propriedade intelectual).

Jogo 3D de exploração e sobrevivência felina, desenvolvido originalmente no **Google AI Studio** e versionado neste repositório.

## Plano mestre e continuidade entre IAs

O documento [MCR-COSMOLOGY-MASTER-PLAN.md](./docs/architecture/MCR-COSMOLOGY-MASTER-PLAN.md) é a referência central para a visão de longo prazo, fases, critérios de aceite, arquitetura procedural, exploração planetária/espacial, ecossistemas, nave, bases, civilizações, persistência, Cowila e governança. Ele deve ser lido em conjunto com `AGENTS.md` e `docs/TASK-BOARD.md`; não substitui as regras de reservas e coordenação. A direção narrativa vigente é Mundo Virtual, sem a antiga identidade Matrix. No Man's Sky serve apenas como referência de escopo e gênero.

## Tecnologias

- React + TypeScript
- Three.js
- Vite
- Tailwind CSS

## Executar localmente

Requer Node.js 22 ou superior.

```bash
npm ci
npm run dev
```

## Verificações antes de publicar

```bash
npm run lint
npm run build
```

O resultado de produção é gerado na pasta `dist/`.

## Publicação no GitHub Pages

O projeto usa o caminho-base `/Tomas-Cat/` definido em `vite.config.ts`. O workflow em `.github/workflows/deploy-pages.yml` compila o projeto e publica `dist/) automaticamente quando há atualizações na branch `main`.

No GitHub, abra **Settings → Pages** e selecione **GitHub Actions** em *Build and deployment*.

Endereço público esperado: https://shaksperio.github.io/Tomas-Cat/

## Continuidade com Google AI Studio

O Google AI Studio é o ambiente de desenvolvimento original. Este repositório contém a cópia versionada do código-fonte. Ao continuar o trabalho no AI Studio, sincronize as alterações exportadas com este repositório e preserve a configuração Vite e o workflow do GitHub Pages.

## Laboratório da Cowila

Interface administrativa de testes ao vivo, avaliação de contexto/raciocínio/personalidade e curadoria de feedback: [Abrir Laboratório da Cowila](https://shaksperio.github.io/Tomas-Cat/cowila-lab). Consulte [`docs/COWILA-LAB.md`](./docs/COWILA-LAB.md) para recursos, limites e roteiro de treinamento.

## Sistemas de jogo em evolução

- Ciclo de sete períodos do dia.
- Iluminação lunar e força especial de Tomas.
- Chuva, neve, vento frio, frio congelante e chuva ácida.
- Prédios acessíveis com zonas internas de abrigo climático.
