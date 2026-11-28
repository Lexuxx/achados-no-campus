# Achados no Campus

<p align="center">
  <img src="assets/brand-logo.png" width="176" alt="Logo do Achados no Campus">
</p>

<p align="center"><strong>Perdeu algo? Ajude a comunidade a encontrar.</strong></p>

<p align="center">
  <a href="https://github.com/Lexuxx/achados-no-campus/actions/workflows/ci.yml"><img src="https://github.com/Lexuxx/achados-no-campus/actions/workflows/ci.yml/badge.svg?branch=main" alt="Status da CI"></a>
  <img src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo" alt="Expo SDK 58">
  <img src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react" alt="React Native 0.88">
  <img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white" alt="TypeScript 6">
</p>

Aplicativo mobile para reunir avisos de objetos perdidos e encontrados em um mural simples, pesquisável e fácil de compartilhar.

## Funcionalidades

- Mural com avisos recentes e filtros para **Perdidos** e **Encontrados**.
- Busca por objeto, categoria, local ou descrição, ignorando espaços externos e diferenças entre maiúsculas e minúsculas (sem expor detalhes ocultos de conferência).
- Cadastro de aviso com foto opcional para itens **Perdidos** e foto de comprovação obrigatória para itens **Encontrados** (câmera ou galeria), além de detalhe oculto para confirmar o verdadeiro dono e ponto onde o item está guardado.
- Proteção antifraude no mural: fotos de itens **Encontrados** aparecem com desfoque forte, dessaturadas (sem cor) e com véu protetor na visão pública, enquanto o autor pode alternar para sua foto original e consultar o gabarito privado em **Meus avisos**.
- Lista **Meus avisos** e opção para marcar os próprios avisos como resolvidos.
- Sincronização compartilhada entre aparelhos com backend **Node.js + SQLite** (`backend/`) e fallback em cache local (`AsyncStorage`) quando offline, além de *pull-to-refresh* e atualização automática no Mural.

## Tecnologias

| Camada | Tecnologia |
| --- | --- |
| Aplicativo | React Native 0.88, Expo SDK 58, Expo Router |
| Linguagem | TypeScript 6 |
| Navegação | Expo Router |
| Backend e banco | Node.js HTTP + SQLite (`node:sqlite`) com armazenamento local de fotos |
| Cache offline | AsyncStorage |
| Ícones | Material Community Icons |
| Qualidade | Jest, Node Test Runner, Expo Doctor, ESLint e TypeScript |
| Integração contínua | GitHub Actions |

## Requisitos

- Node.js **22.13 ou superior** e npm ([versão mínima do Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/)).
- Expo Go compatível com o SDK 58 em um aparelho Android ou iOS para testar no dispositivo.
- Para o modo LAN, computador e aparelho na mesma rede. Em Codespaces ou redes restritas, use o túnel do Expo e internet nos dois dispositivos.

Consulte [Requisitos do projeto](docs/requirements.md) para os requisitos funcionais, critérios de aceite e limitações.

## Começar

Na raiz do projeto (Node.js **22.13+**):

~~~bash
npm ci
npm run start:tunnel
~~~

O comando `npm run start:tunnel` sobe automaticamente o servidor SQLite (`backend/server.mjs`) e o túnel do Expo para vários celulares compartilharem avisos e fotos pela internet. Se PC e celulares estiverem na mesma Wi-Fi doméstica, você também pode usar `npm start`.

Se o Expo solicitar o cliente de túnel, instale-o uma única vez com `npm install --global @expo/ngrok`. O passo a passo completo para **Windows, macOS, Linux e GitHub Codespaces** está em [Guia de execução (PC e Codespaces)](docs/codespace-run.md).

## Comandos de qualidade

| Comando | Resultado |
| --- | --- |
| `npm test` | Executa os testes em modo interativo |
| `npm run test:ci` | Executa os testes unitários do app e gera cobertura |
| `npm run test:backend` | Testa os endpoints HTTP, upload de fotos e SQLite no backend |
| `npm run lint` | Analisa o código com ESLint |
| `npm run typecheck` | Verifica os tipos TypeScript |
| `npx --yes expo-doctor` | Confere configuração e dependências do Expo |
| `npx expo export --platform android` | Gera o bundle Android sem precisar de aparelho |

O workflow [CI](.github/workflows/ci.yml) executa testes de backend e app, lint, typecheck, Expo Doctor e exportação Android em pushes para `main` e pull requests para `main`.

## Documentação

- [Requisitos](docs/requirements.md) — escopo, regras e critérios de aceite.
- [Especificação](docs/specs.md) — arquitetura, navegação, dados e qualidade.
- [Identidade visual](docs/identidade-visual.md) — logo, paleta e decisões de interface.
- [Execução no PC e Codespace](docs/codespace-run.md) — preparação, servidores, túnel, solução de problemas e roteiro de verificação.
- [Roteiro de apresentação](docs/roteiro-apresentacao.md) — fluxo para demonstrar o protótipo.

## Limites do protótipo

Em desenvolvimento/túnel, os avisos e fotos são compartilhados pelo servidor SQLite local em `backend/` (identificando autoria pelo dispositivo via `X-Device-Id`, sem contas ou login institucional). Os dados e contatos iniciais são fictícios; não use informações pessoais reais na apresentação.

O escopo atual e as próximas etapas estão descritos em [Requisitos](docs/requirements.md) e [Especificação](docs/specs.md).
