# Achados no Campus

Aplicativo mobile para aproximar quem perdeu um objeto de quem o encontrou no campus.

## Problema e proposta

Avisos de itens perdidos ficam espalhados por grupos e conversas. O app reúne os anúncios em um mural simples, com busca por objeto ou local, filtros e um caminho claro para combinar a devolução.

## Protótipo

- Mural com anúncios de demonstração e filtros por perdidos/encontrados.
- Cadastro de aviso com tipo, categoria, local, descrição e contato opcional.
- Busca por nome, categoria, descrição ou localização.
- Detalhes do anúncio, compartilhamento pelo menu nativo e conclusão dos próprios avisos.
- Persistência local no aparelho.

O protótipo não tem conta, servidor ou sincronização entre aparelhos. Os anúncios iniciais e contatos são fictícios. Não use dados pessoais reais na apresentação.

## Rodar no Expo Go

```bash
npm ci
npx expo start --go
```

Para conectar um aparelho quando a rede local ou o Codespace impedir o acesso direto ao Metro:

```bash
npx expo start --tunnel --go
```

O túnel Expo usa um endereço público temporário e exige internet no computador e no celular. Se o CLI pedir o pacote de túnel, instale `@expo/ngrok` no ambiente e execute o comando novamente. No celular, abra o Expo Go e leia o QR exibido pelo servidor.

Para validar a cópia do Codespace antes de abrir o túnel:

```bash
npm run typecheck
npm run lint
npx expo-doctor
npx expo export --platform android
```

O roteiro para a próxima sessão está em [`docs/codespace-run.md`](docs/codespace-run.md).

A identidade visual e os papéis das cores estão em [`docs/identidade-visual.md`](docs/identidade-visual.md).

## Apresentação

1. Abra o mural e mostre os filtros e a busca.
2. Publique um item perdido ou encontrado com um local do campus.
3. Abra **Meus avisos**, entre no anúncio e marque-o como resolvido.
4. Explique que a versão demonstrativa guarda os avisos no próprio aparelho; uma próxima etapa seria sincronizar com um backend institucional.
