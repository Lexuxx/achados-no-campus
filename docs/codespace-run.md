# Rodar e conferir no GitHub Codespaces

O app usa Expo SDK 58, Expo Router e módulos incluídos no Expo Go. Não há `android/` ou `ios/` para compilar manualmente.

## Preparar o Codespace

Na raiz do repositório:

```bash
npm ci
npm run test:ci
npm run typecheck
npm run lint
npx --yes expo-doctor
npx expo export --platform android
```

Se o export concluir, o bundle Android foi empacotado sem depender do aparelho.

## Abrir no celular pelo túnel

```bash
npm run start:tunnel
```

Deixe o servidor aberto. Se o Expo CLI pedir o cliente de túnel, instale-o no ambiente do Codespace e tente novamente:

```bash
npm install --global @expo/ngrok
npm run start:tunnel
```

No Android, abra o Expo Go e escaneie o QR que o terminal do Codespace mostrar. O celular precisa de internet; o túnel fornece ao Expo Go um endereço temporário para chegar ao Metro dentro do Codespace.

## Fluxo visual de demonstração

1. No **Mural**, pesquise um item de exemplo e alterne entre **Perdidos** e **Encontrados**.
2. Toque em **Publicar um aviso**, escolha o tipo, preencha objeto e local e publique.
3. Abra **Meus avisos**, selecione o novo anúncio e toque em **Marcar como resolvido**.
4. Feche e reabra o app; o anúncio deve continuar salvo localmente.

Os dados de demonstração são fictícios. Não publique contatos pessoais no túnel ou no repositório.
