# FrotaCheck

Controle e checagem de frota de veículos.

## O problema

Quem cuida de uma frota precisa checar os veículos de forma organizada e recorrente. Sem um registro estruturado, essa checagem vira papel solto e é fácil perder o histórico do que já foi conferido. O FrotaCheck é uma aplicação web criada para apoiar esse controle e essa checagem da frota.

## O que o projeto faz

Aplicação web de controle e checagem de frota de veículos, com dados persistidos no Firebase/Firestore (o repositório inclui `firebase-applet-config.json` e `firestore.rules`).

## Stack

- React 19 + TypeScript
- Vite 6
- Tailwind CSS 4
- Firebase / Firestore
- Componentes de interface com Base UI / shadcn e ícones lucide-react

## Como rodar localmente

Pré-requisito: Node.js.

```bash
npm install
npm run dev
```

O servidor de desenvolvimento sobe com Vite na porta 3000 (`vite --port=3000 --host=0.0.0.0`).

Outros comandos do `package.json`:

```bash
npm run build    # build de produção
npm run preview  # pré-visualizar o build
npm run lint     # checagem de tipos (tsc --noEmit)
```

Variáveis de ambiente: veja o arquivo `.env.example` do repositório.

## Contexto do autor

Projeto de Adilson de Lima Santos, profissional de Suporte de TI N1/N2 / Service Desk que automatiza rotinas com Python, PowerShell e Bash e também desenvolve aplicações web para problemas reais da operação.

Perfil: https://github.com/Adilson-ls
