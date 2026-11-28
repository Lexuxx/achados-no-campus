# Guia de execução no PC e no GitHub Codespaces

Este guia explica passo a passo como subir o aplicativo (**Expo Go · SDK 58**) junto com o servidor compartilhado (**Node.js + SQLite**) tanto no seu **PC pessoal (Windows, macOS ou Linux)** quanto no **GitHub Codespaces**, para testar ou apresentar em vários celulares sincronizados.

> **Importante:** você **não precisa abrir dois terminais** nem configurar IP ou `.env` manualmente. Um único comando (`npm run start:tunnel` ou `npm start`) sobe automaticamente:
> 1. O backend HTTP + banco SQLite (`backend/server.mjs` na porta `8000`);
> 2. O servidor do Expo (`8081`) com proxy integrado para `/api/*` e `/uploads/*` pelo mesmo endereço/túnel.

---

## 1. Pré-requisitos

### No computador (se for rodar no PC)
- **Node.js 22.13 ou superior** (obrigatório pelo Expo SDK 58 e pelo módulo nativo `node:sqlite`).
  - Se ainda não tiver ou estiver em uma versão antiga (ex.: Node 18 ou 20), baixe a versão LTS 22+ em [nodejs.org](https://nodejs.org/).
- **Git** instalado (para clonar o repositório).

### Nos celulares de teste
- Aplicativo **Expo Go** compatível com **Expo SDK 58** instalado (Google Play Store no Android ou App Store no iOS).
- Acesso à internet no celular (Wi-Fi ou 4G/5G).

---

## 2. Baixar e preparar o projeto

Abra o terminal (**PowerShell** no Windows, **Terminal** no Mac/Linux, ou o terminal integrado do **Codespace**):

```bash
# Se ainda não baixou o projeto no PC:
git clone https://github.com/Lexuxx/achados-no-campus.git
cd achados-no-campus

# Confira se o Node é >= 22.13.0:
node -v

# Instale as dependências do projeto:
npm ci

# Instale o cliente de túnel do Expo (necessário para o modo túnel):
npm install --global @expo/ngrok
```

*(No GitHub Codespaces, pule o `git clone` e rode `node -v`, `npm ci` e `npm install --global @expo/ngrok` direto na raiz `/workspaces/achados-no-campus`.)*

### Conferência opcional (testes e build)

Se quiser conferir antes de subir que está tudo passando:

```bash
npm run test:backend
npm run test:ci
npm run lint
npm run typecheck
npx --yes expo-doctor
```

---

## 3. Subir os servidores (Expo + SQLite)

Escolha **um** dos dois modos abaixo e **deixe esse terminal aberto** durante todo o uso/apresentação.

### Opção A — Modo Túnel (recomendado para apresentação e faculdade)

Use este modo quando os celulares estiverem no **4G/5G** ou em **Wi-Fi de campus/empresa** (onde dispositivos na mesma rede costumam ser bloqueados de se enxergar) ou ao rodar no **Codespaces**:

```bash
npm run start:tunnel
```

Aguarde aparecer no terminal (pode levar alguns segundos na primeira vez):

- `[backend] API Achados no Campus (SQLite) ouvindo em http://0.0.0.0:8000`
- `Tunnel connected.`
- `Tunnel ready.`
- O **QR Code** e a linha `› Metro: exps://...exp.direct`

### Opção B — Modo Rede Local / Wi-Fi (opcional em casa)

Use este modo apenas se o **PC e todos os celulares estiverem na mesma Wi-Fi doméstica** sem bloqueio entre aparelhos:

```bash
npm start
```

> **Windows:** se aparecer um aviso do **Firewall do Windows** ao rodar `npm start` ou `node`, clique em **Permitir acesso** para o celular conseguir alcançar o PC.

### Rodar o backend separado (opcional)

Se quiser subir apenas o servidor SQLite manualmente em outro terminal, use `npm run backend`. Quando a porta `8000` já estiver respondendo, `npm run start:tunnel` e `npm start` detectam o servidor ativo e o reutilizam automaticamente.

---

## 4. Abrir nos celulares e testar a sincronização

1. **Android:** abra o **Expo Go** → toque em **Scan QR code** e aponte para o QR Code do terminal (ou toque em **Enter URL manually** e cole a URL `exps://...exp.direct`).
2. **iOS (iPhone):** abra a **Câmera** do iPhone, aponte para o QR Code e toque na notificação para abrir no **Expo Go**.
3. Na primeira abertura pelo túnel, aguarde cerca de **15–25 segundos** até aparecer no terminal `Android Bundled ...` (ou `iOS Bundled ...`).
4. **Confira o selo no Mural:** abaixo de *Avisos recentes*, confirme que está aparecendo **`MURAL ONLINE`** (ponto verde-água). Se aparecer `MURAL LOCAL`, o celular não alcançou o backend do PC/Codespace.
5. **Como atualizar entre dois celulares:**
   - Publique um aviso (com foto) no **celular 1**.
   - No **celular 2**, **puxe a lista do Mural para baixo** (*pull-to-refresh*), toque no botão de atualizar ao lado de `MURAL ONLINE` ou aguarde cerca de 10 segundos para aparecer automaticamente.

---

## 5. Como zerar o banco antes da apresentação (opcional)

Os avisos criados durante seus testes ficam salvos no seu computador/Codespace em:
- Banco SQLite: `backend/data/achados.db`
- Fotos enviadas: `backend/uploads/`

Se quiser apagar seus testes e voltar apenas aos **5 avisos de demonstração** antes de apresentar:

1. Pare o servidor no terminal pressionando `Ctrl+C`.
2. Apague as pastas de dados locais:
   - **Windows (PowerShell):**
     ```powershell
     Remove-Item -Recurse -Force backend\data, backend\uploads -ErrorAction SilentlyContinue
     ```
   - **macOS / Linux / Codespaces:**
     ```bash
     rm -rf backend/data backend/uploads
     ```
3. Suba novamente com `npm run start:tunnel`. O servidor recria o banco limpo e preenche os 5 itens iniciais automaticamente.

---

## 6. Solução rápida de problemas

- **Erro `ERR_UNKNOWN_BUILTIN_MODULE` ou aviso de versão do Node:** rode `node -v` e confirme que está usando **Node 22.13 ou superior**.
- **Erro de porta `8081` ou `8000` já em uso (servidor antigo preso):**
  - **Windows (PowerShell):**
    ```powershell
    Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
    ```
  - **macOS / Linux / Codespaces:**
    ```bash
    pkill -f '[e]xpo start' || true
    pkill -f '[b]ackend/server.mjs' || true
    ```
  Depois rode `npm run start:tunnel` novamente.
- **Túnel caiu (`Tunnel connection has been closed`):** pressione `Ctrl+C` no terminal e rode `npm run start:tunnel` de novo (escaneie o novo QR/URL se ele mudar).
- **Wi-Fi da faculdade bloqueia o túnel (`*.exp.direct`) ou o ngrok não conecta:**
  - Coloque o **celular no 4G/5G** (o celular não precisa estar na mesma Wi-Fi do notebook ao usar `npm run start:tunnel`).
  - Se o próprio Wi-Fi do notebook bloquear o ngrok de saída, roteie a internet do celular (hotspot 4G/5G) para o notebook e rode `npm run start:tunnel`.
- **App abriu com código antigo ou erro de cache no Expo Go:**
  - Pressione `Ctrl+C`, feche o Expo Go no celular e suba em dois terminais com limpeza de cache:
    - Terminal 1: `npm run backend`
    - Terminal 2: `npx expo start --tunnel ngrok --go --clear`

---

## 7. Roteiro rápido de demonstração (entre dois celulares)

1. Abra o mesmo QR Code / URL do túnel em **dois celulares** e confirme o selo **`MURAL ONLINE`**.
2. No **celular 1**, pesquise no **Mural** e alterne entre **Perdidos** e **Encontrados**.
3. Toque em **Publicar um aviso**, escolha **Encontrei**, preencha objeto e local, tire ou escolha a **foto obrigatória**, preencha o **detalhe oculto para conferir o dono**, escolha onde o item está guardado e publique.
4. No **celular 2**, puxe o **Mural** para baixo (ou toque no botão de atualizar): o novo aviso aparece com a foto **borrada e sem cor** (protegida), sem exibir o gabarito oculto nem o botão de foto original.
5. No **celular 1**, abra **Meus avisos** (ou os detalhes do aviso), alterne entre **Visão pública (protegida)** e **Minha foto original**, confira o gabarito oculto e toque em **Marcar como resolvido**; atualize no **celular 2** para mostrar que o status mudou para todos.

Os dados iniciais de demonstração são fictícios. Não publique contatos pessoais reais durante testes ou no repositório.
