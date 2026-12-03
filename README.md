# Playwright E2E Hybrid Framework

Projeto de portfólio para demonstrar automação de testes de interface e API usando Playwright, TypeScript e Page Object Model (POM).

## O que está coberto

- **UI:** login, bloqueio de usuário e fluxo de compra no site de demonstração Sauce Demo.
- **API:** criação de reserva e validação da resposta na API Restful Booker.
- **POM:** páginas e ações de interface organizadas em `pages/`.
- **CI:** execução automática no GitHub Actions a cada push ou pull request para `main`.

Os testes usam serviços públicos de demonstração pela internet; portanto, precisam de conexão e podem depender da disponibilidade desses serviços.

## Pré-requisitos

- Node.js 18 ou superior
- npm

## Instalação e execução

```bash
npm ci
npx playwright install chromium
npm test
```

Para executar uma camada específica:

```bash
npm run test:ui
npm run test:api
```

Para abrir o relatório HTML após a execução:

```bash
npm run test:report
```

## Estrutura

```text
.
├── .github/workflows/playwright.yml
├── pages/
├── tests/
│   ├── api/
│   └── ui/
├── package.json
└── playwright.config.ts
```
