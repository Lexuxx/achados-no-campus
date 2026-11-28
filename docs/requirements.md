# Requisitos do projeto

## Visão geral

O Achados no Campus reúne em um mural avisos de objetos perdidos e encontrados em uma comunidade de campus. A versão atual é um protótipo mobile executado com Expo Go.

## Público e contexto

- Estudantes e funcionários que perderam um objeto.
- Pessoas que encontraram um objeto e querem ajudar na devolução.
- Uso rápido em um aparelho Android ou iOS.

## Requisitos funcionais

| ID | Requisito | Critério de aceite |
| --- | --- | --- |
| RF-01 | Exibir avisos no mural | A tela inicial mostra os avisos disponíveis, com tipo, objeto e local. |
| RF-02 | Filtrar avisos | A pessoa pode escolher Todos, Perdidos ou Encontrados. |
| RF-03 | Pesquisar avisos | A busca encontra texto no objeto, categoria, local e descrição; ignora espaços externos e diferenças entre maiúsculas e minúsculas. |
| RF-04 | Publicar aviso | O formulário aceita tipo, categoria, objeto, local, descrição e contato opcional. |
| RF-05 | Validar campos essenciais | Objeto e local precisam ter pelo menos três caracteres após remover espaços externos. |
| RF-06 | Consultar detalhes | Um aviso abre uma tela com descrição, local, data e contato disponível. |
| RF-07 | Compartilhar aviso | Avisos de demonstração podem ser enviados pelo menu nativo do aparelho. |
| RF-08 | Gerir avisos próprios | Um aviso criado no aparelho aparece em Meus avisos e pode ser marcado como resolvido. |
| RF-09 | Manter os dados locais | Avisos são gravados no AsyncStorage e restaurados ao abrir o app novamente. |
| RF-10 | Fornecer conteúdo demonstrativo | O primeiro uso inclui avisos e contatos fictícios para explorar o mural. |

## Requisitos não funcionais

- **Plataformas:** Android e iOS pelo Expo Go; execução de desenvolvimento via Expo SDK 58, que exige Node.js 22.13 ou superior ([referência oficial](https://docs.expo.dev/versions/v58.0.0/)).
- **Tecnologia:** React Native, TypeScript em modo estrito e Expo Router.
- **Acessibilidade:** controles interativos têm rótulos e papéis acessíveis; tipos e estados também são apresentados em texto ou ícone, não só por cor.
- **Resiliência local:** se o cache estiver ausente ou inválido, o app permanece utilizável com os avisos demonstrativos.
- **Privacidade na demonstração:** dados demonstrativos são fictícios; não incluir credenciais ou informações pessoais reais no repo.
- **Qualidade contínua:** CI executa testes unitários, lint, verificação de tipos, Expo Doctor e exportação Android.

## Fora do escopo atual

- Login, perfis ou identidade institucional.
- Backend, banco remoto e sincronização entre aparelhos.
- Fotos de objetos, chat, mapa ou notificações push.
- Moderação, denúncia de conteúdo e painel administrativo.
- Garantia de devolução ou verificação da titularidade do objeto.

Esses itens exigem decisões de produto, segurança e infraestrutura antes de entrarem no escopo.

## Critérios de aceite da versão atual

1. **npm ci** instala as dependências usando o lockfile.
2. **npm run test:ci**, **npm run lint** e **npm run typecheck** terminam sem erros.
3. **npx --yes expo-doctor** aprova a configuração do Expo.
4. **npx expo export --platform android** gera o bundle Android.
5. No Expo Go, é possível pesquisar, filtrar, publicar, compartilhar, resolver e restaurar avisos locais após fechar e reabrir o app.

Os quatro primeiros critérios rodam na CI. O quinto requer teste no aparelho; consulte [o roteiro do Codespace](codespace-run.md).
