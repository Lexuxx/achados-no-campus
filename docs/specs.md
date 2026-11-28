# Especificação do produto e da implementação

## 1. Escopo

Aplicativo mobile-first para publicar e encontrar avisos de itens perdidos ou encontrados em um campus. A implementação atual é local e demonstrativa, sem serviço remoto.

## 2. Navegação

| Rota | Tela | Responsabilidade |
| --- | --- | --- |
| **/** | Mural | Exibir avisos, pesquisar e alternar os filtros. |
| **/novo** | Novo aviso | Validar e registrar um item perdido ou encontrado. |
| **/meus-avisos** | Meus avisos | Listar os itens criados no aparelho e destacar seus estados. |
| **/item/[id]** | Detalhe | Mostrar dados do item, compartilhar ou resolver um aviso próprio. |

As telas principais usam a navegação por abas do Expo Router. Os formulários e detalhes abrem como rotas dedicadas.

## 3. Modelo de dados

### Aviso (CampusItem)

| Campo | Tipo | Regra |
| --- | --- | --- |
| id | string | IDs demonstrativos usam o prefixo **demo-**; novos avisos usam **local-**. |
| title | string | Obrigatório; mínimo de três caracteres após aparar espaços. |
| kind | **lost** ou **found** | Indica se o item foi perdido ou encontrado. |
| category | categoria | Eletrônicos, Acessórios, Chaves, Material de estudo, Garrafas ou Outros. |
| location | string | Obrigatório; mínimo de três caracteres após aparar espaços. |
| description | string | Opcional (descrição pública). |
| contact | string | Opcional. |
| createdAt | ISO 8601 | Criado no aparelho ao publicar. |
| status | **open** ou **resolved** | Novos avisos começam em **open**; resolver altera para **resolved**. |
| isMine | boolean | Distingue avisos locais criados pela pessoa dos dados demonstrativos. |
| photoUri | string (opcional/obrigatória) | URI local da foto; opcional para **lost** e obrigatória para **found**. |
| verificationHint | string (obrigatório em found) | Detalhe oculto usado pelo autor para confirmar o dono; não aparece no mural, nos detalhes públicos nem na busca. |
| custodyLocation | string (opcional em found) | Ponto onde o item está guardado (Comigo, Portaria, Biblioteca, Cantina ou Secretaria). |

## 4. Pesquisa, filtros e proteção antifraude

- O filtro **all** inclui os dois tipos; **lost** e **found** selecionam um tipo.
- A busca percorre objeto, categoria, local, ponto de guarda e descrição pública (excluindo **verificationHint**).
- A consulta é aparada e comparada sem diferenciar maiúsculas e minúsculas.
- Combinar filtro e busca usa uma condição AND: o item precisa corresponder aos dois.
- O estado resolvido não altera a busca por texto ou tipo; a tela de detalhes e Meus avisos mostram o estado.
- **Proteção de fotos em itens encontrados:** na visão pública do Mural e nos detalhes de terceiros, `shouldProtectItemPhoto` mantém a foto com desfoque pesado, dessaturação sem cor, contraste comprimido e véu neutro com selo de proteção. Apenas o autor (`isMine`) vê sua foto em **Meus avisos** e pode alternar entre a visão pública protegida e a foto original nos detalhes.

## 5. Persistência

- Adaptador: **@react-native-async-storage/async-storage** para os avisos e **expo-file-system** (`Paths.document/item-photos`) para cópia local das fotos.
- Chave: **@achados-no-campus/items-v1**.
- A lista demonstrativa é usada até o carregamento do armazenamento terminar.
- Cache válido substitui a lista inicial; cache ausente ou inválido mantém os dados demonstrativos.
- Se uma foto local não estiver mais acessível, o cartão e os detalhes voltam automaticamente para o ícone da categoria.
- Alterações são serializadas em JSON depois que a leitura inicial termina.
- Os dados e fotos não saem do aparelho e não são compartilhados com outras instalações.

## 6. Estrutura do código

| Caminho | Responsabilidade |
| --- | --- |
| **src/app/** | Rotas Expo Router e composição das telas. |
| **src/components/** | Blocos visuais reutilizáveis do app, incluindo `item-photo.tsx` para proteção visual. |
| **src/contexts/items-context.tsx** | Estado dos avisos, carregamento e gravação local. |
| **src/data/demo-items.ts** | Conteúdo demonstrativo fictício. |
| **src/domain/items.ts** | Regras puras para pesquisa, filtros, validação e proteção de fotos. |
| **src/types/item.ts** | Tipos de domínio e categorias permitidas. |
| **src/utils/item-photo.ts** | Persistência local de fotos capturadas ou escolhidas. |
| **src/theme/colors.ts** | Paleta e espaçamentos usados na interface. |
| **assets/brand-logo.png** | Logo usada na identidade do projeto. |

## 7. Identidade visual

A interface usa a marca recebida como referência e os tokens definidos em **src/theme/colors.ts**: azul-marinho **#193873**, turquesa **#32B7A4**, amarelo **#F7C448**, marfim e branco quente. A especificação visual completa está em [identidade-visual.md](identidade-visual.md).

## 8. Estratégia de qualidade

- **Unitário:** Jest com preset **jest-expo**; regras puras do mural cobrem filtro por tipo, busca por campos, caixa, acentos e termos sem resultado.
- **Estático:** ESLint e TypeScript estrito.
- **Compatibilidade Expo:** Expo Doctor.
- **Empacotamento:** export Android pelo Expo CLI.
- **Manual:** Expo Go em aparelho real; instalação, túnel, persistência e compartilhamento precisam de verificação no dispositivo.

A GitHub Actions executa os checks automatizados em pushes para **main** e pull requests destinados a **main**. A validação manual não é substituída pela CI.

## 9. Decisões e limites conhecidos

- A persistência local permite uma demonstração sem infraestrutura, mas não entrega um mural compartilhado.
- Contatos opcionais aparecem nos detalhes e na mensagem de compartilhamento; usar apenas dados fictícios no protótipo.
- O app não autentica autoria: **isMine** é um estado local da demonstração, não uma garantia de identidade.
- Para tornar o mural comunitário, a próxima etapa precisa definir backend, autenticação, moderação, retenção de dados e política de privacidade.
