# Rodar e conferir no GitHub Codespaces

O app usa Expo SDK 58, Expo Router e módulos incluídos no Expo Go. Não há `android/` ou `ios/` para compilar manualmente.

## 1. Pré-requisitos no celular

- Instale o aplicativo **Expo Go** compatível com **Expo SDK 58** (Play Store no Android ou App Store no iOS).
- Garanta que o celular tenha acesso à internet (Wi-Fi ou 4G/5G — não precisa estar na mesma rede do Codespace).

## 2. Preparar o Codespace

Na raiz do repositório (`/workspaces/achados-no-campus`), verifique o Node.js (**22.13 ou superior**) e instale as dependências e o cliente de túnel (`@expo/ngrok`):

```bash
node -v
npm ci
npm install --global @expo/ngrok
```

> **Por que `@expo/ngrok`?** O script `npm run start:tunnel` executa `expo start --tunnel ngrok --go` para abrir o túnel diretamente via ngrok, sem precisar fazer login em conta Expo (`npx expo login`).

Se quiser validar o projeto antes de subir o servidor:

```bash
npm run test:ci
npm run lint
npm run typecheck
npx --yes expo-doctor
npx expo export --platform android
```

## 3. Subir o túnel do Expo

Se houver outro servidor Expo rodando em segundo plano na porta `8081`, encerre-o antes e inicie o túnel mantendo o terminal aberto:

```bash
pkill -f '[e]xpo start' || true
npm run start:tunnel
```

Aguarde aparecer no terminal:

- `Tunnel connected.`
- `Tunnel ready.`
- O **QR Code** e a linha `› Metro: exps://...exp.direct`

Deixe esse terminal aberto enquanto estiver usando o app no celular.

## 4. Abrir no celular

- **Android:** abra o **Expo Go** → toque em **Scan QR code** e aponte para o QR Code do terminal (ou toque em **Enter URL manually** e cole a URL `exps://...exp.direct`).
- **iOS:** abra a **Câmera** do iPhone, aponte para o QR Code e toque na notificação para abrir no Expo Go.

Na primeira abertura pelo túnel, aguarde ~15–25 segundos até o terminal exibir `Android Bundled ...` (ou `iOS Bundled ...`). Os recarregamentos seguintes ficam bem mais rápidos.

## 5. Se algo falhar no túnel ou no celular

- **Porta `8081` ocupada:** rode `pkill -f '[e]xpo start' || true` e depois `npm run start:tunnel`.
- **Túnel caiu (`Tunnel connection has been closed`):** pressione `Ctrl+C` no terminal e rode `npm run start:tunnel` novamente (escaneie o novo QR/URL se mudar).
- **Erro ou cache antigo no Expo Go:** pressione `Ctrl+C` e suba com limpeza de cache:
  ```bash
  npx expo start --tunnel ngrok --go --clear
  ```
- **Celular não carrega `*.exp.direct`:** verifique se o Wi-Fi da faculdade/empresa ou alguma VPN está bloqueando o domínio do túnel e teste pelo 4G/5G.

## 6. Fluxo visual de demonstração

1. No **Mural**, pesquise um item de exemplo e alterne entre **Perdidos** e **Encontrados**.
2. Toque em **Publicar um aviso**, escolha **Encontrei**, preencha objeto e local, tire ou escolha a foto obrigatória, preencha o **detalhe oculto para conferir o dono**, escolha onde o item está guardado e publique.
3. Confira no **Mural** que a foto do item encontrado aparece borrada e sem cor (protegida) e abra o item para alternar entre **Visão pública (protegida)** e **Minha foto original**, além de conferir o gabarito oculto.
4. Abra **Meus avisos**, selecione o novo anúncio e toque em **Marcar como resolvido**.
5. Feche e reabra o app; o anúncio e a foto devem continuar salvos localmente.

Os dados de demonstração são fictícios. Não publique contatos pessoais no túnel ou no repositório.
