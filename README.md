> **Aplicação online:** [https://mvneves-dev.github.io/sistema-financeiro-com-ia/](https://mvneves-dev.github.io/sistema-financeiro-com-ia/)

﻿# Sistema Financeiro Local

[![React](https://img.shields.io/badge/React-18.3-149eca?logo=react)](https://react.dev/) [![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6?logo=typescript)](https://www.typescriptlang.org/) [![Vite](https://img.shields.io/badge/Vite-5.4-646cff?logo=vite)](https://vite.dev/) [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-CDN-06b6d4?logo=tailwindcss)](https://tailwindcss.com/)

Aplicação financeira local para pequenos negócios acompanharem ganhos, gastos, contas previstas e saldo realizado. Apesar do nome histórico da pasta, o produto não usa modelo de IA: as análises são cálculos determinísticos feitos sobre os lançamentos cadastrados.

## O Problema & A Solução

Pequenos negócios podem registrar entradas e despesas sem separar o caixa já realizado das contas que ainda vencem. Essa distinção torna difícil entender o saldo atual e prever compromissos. O sistema organiza ganhos e gastos por categoria, data de vencimento e situação de pagamento, apresenta o caixa realizado e as contas previstas por mês ou ano e destaca variações com regras transparentes.

## Arquitetura & Decisões Técnicas

- **Local-first:** lançamentos e categorias ficam em coleções no `localStorage`, isoladas pelo prefixo do projeto. A persistência valida o formato e não substitui registros ilegíveis por listas vazias.
- **Sincronização entre abas:** `StorageEvent` atualiza os dados em outras abas abertas na mesma origem.
- **Separação de domínio e UI:** regras de caixa e análise ficam em `src/lib`; telas ficam em `src/telas`; formulários e gráficos em `src/components`.
- **Tipagem de domínio:** `Transacao`, `Categoria`, `TipoLancamento` e `DadosTransacao` definem os contratos principais; `npx tsc --noEmit` verifica o código.
- **Análise explicável sem serviço externo:** entradas, saídas, percentuais e maiores despesas são calculados em `src/lib/analise.ts` e `src/lib/caixa.ts`. Nenhuma chave de API é necessária.

```mermaid
flowchart LR
  U[Pessoa responsável pelo caixa] --> UI[Telas React]
  UI --> FORM[Formulário de lançamentos]
  FORM --> DOM[Regras de caixa e análise em src/lib]
  DOM --> LS[(localStorage: transações e categorias)]
  LS --> SE[StorageEvent entre abas]
  DOM --> KPI[Resumo, contas previstas e indicadores]
  KPI --> G[Gráficos Recharts]
```

## Funcionalidades & Fluxos Principais

- **Resumo (`Resumo.tsx`):** navegação por mês/ano, caixa realizado, totais que entraram e saíram, valores a receber/a pagar, resultado previsto e alertas de atraso.
- **Análise do período (`analise.ts`):** aponta saldo negativo ou percentual que sobrou, categoria de maior gasto, comparação de gastos com o período anterior e maior despesa individual.
- **Lançamentos (`Lancamentos.tsx`):** busca, filtro por ganho/gasto, edição e remoção.
- **Cadastro (`FormTransacao.tsx`):** descrição, valor, categoria, vencimento, estado pendente/pago e data efetiva de recebimento/pagamento. O caixa realizado usa a data efetiva; o previsto usa vencimentos ainda abertos.
- **Categorias (`Categorias.tsx`):** cria categorias de ganho e gasto com cor; impede exclusão enquanto a categoria estiver em uso.
- **Dados demonstrativos (`useFinanceiro.ts`):** ao abrir uma base nova, cria categorias e lançamentos de exemplo dos últimos três meses, removíveis pela tela principal.

## Stack Tecnológica

| Tecnologia | Papel | Justificativa |
|---|---|---|
| React 18 | Componentes, formulários e estado | Separa resumo, lançamentos e categorias |
| TypeScript 5.6 | Modelos e contratos do domínio | Explicita formas dos registros financeiros |
| Vite 5 | Desenvolvimento e empacotamento | Servidor local e build de produção |
| Tailwind CSS via CDN | Estilos utilitários | Estilização usada pelas telas atuais |
| Recharts | Gráficos de barras e categorias | Mostra entradas/saídas e composição de gastos |
| date-fns | Períodos, vencimentos e datas | Navegação mensal/anual e comparação temporal |
| Lucide React | Ícones de navegação e ações | Ícones consistentes nas telas |
| Web APIs (`localStorage`, `StorageEvent`, `FileReader`) | Persistência, sincronização e leitura de arquivos suportada no núcleo | Mantém o armazenamento no navegador |

## Estrutura do Projeto

```text
src/
├── App.tsx                   # Composição da aplicação e estado de navegação
├── main.tsx                  # Ponto de entrada React
├── nucleo.ts                 # Coleções locais e sincronização entre abas
├── components/
│   ├── Estados.tsx           # Estados de carregamento, erro e vazio
│   ├── FormTransacao.tsx     # Cadastro/edição de ganhos e gastos
│   ├── Graficos.tsx          # Gráficos de evolução e categorias
│   └── Navegacao.tsx         # Navegação entre telas
├── lib/
│   ├── analise.ts            # Indicadores e observações determinísticas
│   ├── caixa.ts              # Realizado, previsto e situação das contas
│   ├── formato.ts            # Datas e moeda brasileira
│   ├── tipos.ts              # Tipos das entidades financeiras
│   └── useFinanceiro.ts      # Persistência, carga inicial e ações
└── telas/
    ├── Categorias.tsx        # Gestão de categorias
    ├── Lancamentos.tsx       # Consulta e edição dos registros
    └── Resumo.tsx            # Indicadores por mês/ano
```

## Como Executar Localmente

```bash
git clone <URL_DO_REPOSITORIO>
cd sistema-financeiro-com-ia
npm install
npm run dev
```

Abra a URL local mostrada pelo Vite. Os primeiros dados demonstrativos são criados no navegador; remova-os no aviso da tela quando quiser começar uma base limpa. Nenhum `.env` é necessário; `.env.example` está incluído para registrar isso explicitamente.

```bash
npm run build
```

Os dados existem apenas neste navegador e nesta origem. Limpar o armazenamento do site apaga os registros; este projeto não oferece atualmente exportação, backup remoto ou sincronização entre dispositivos.

## Roadmap de Evolução

1. Criar exportação/importação de backup JSON versionado com validação de esquema.
2. Adicionar testes unitários para caixa previsto/realizado, vencimentos e comparações de período.
3. Incluir recorrência de contas com geração revisável dos lançamentos futuros.
4. Projetar uma camada de persistência remota opcional com autenticação e trilha de auditoria, preservando o modo local.
