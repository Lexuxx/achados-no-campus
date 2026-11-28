# Roteiro da apresentação

## Problema

Quando alguém perde um objeto na faculdade, a informação costuma ficar em conversas separadas. Quem encontra não sabe onde publicar o aviso e quem perdeu não sabe onde procurar.

## Proposta

O Achados no Campus coloca esses avisos em um mural pesquisável. A pessoa informa se perdeu ou encontrou o objeto, escolhe uma categoria, descreve o local e deixa um contato opcional para combinar a devolução.

## Demonstração

1. Abra o app em dois aparelhos pelo túnel do Expo (`npm run start:tunnel`) e confirme o selo **MURAL ONLINE**.
2. No **Mural**, busque por “fone” e filtre os itens perdidos.
3. Publique no primeiro aparelho um aviso de item **Encontrei** com foto obrigatória, ponto de guarda e detalhe oculto de conferência.
4. Puxe o **Mural** para baixo no segundo aparelho para mostrar o novo item sincronizado com desfoque sem cor que impede fraudes, e no primeiro aparelho abra **Meus avisos** para exibir a foto original e o gabarito privado do autor.
5. Em **Meus avisos**, abra o aviso e marque-o como resolvido.

## Limite e evolução

Esta versão sincroniza avisos e fotos por meio de um servidor Node + SQLite de demonstração (identificando autoria pelo aparelho, sem contas). Uma versão para uso real no campus precisaria de login institucional, moderação de avisos, armazenamento em nuvem e proteção avançada dos contatos.
