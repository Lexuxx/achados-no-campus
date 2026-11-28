import type { CampusItem, ItemKind } from '../types/item';

export type ItemListFilter = 'all' | ItemKind;

export type NewItemValidationInput = {
  kind: ItemKind;
  title: string;
  location: string;
  photoUri?: string;
  verificationHint?: string;
};

export type NewItemValidationResult =
  | { valid: true }
  | { valid: false; error: string };

function normalizeSearchText(value: string) {
  return value.trim().toLocaleLowerCase('pt-BR');
}

export function filterCampusItems(
  items: readonly CampusItem[],
  filter: ItemListFilter,
  query: string,
) {
  const normalizedQuery = normalizeSearchText(query);

  return items.filter((item) => {
    const matchesFilter = filter === 'all' || item.kind === filter;
    // verificationHint é propositalmente excluído da busca pública para não expor o gabarito.
    const searchableText = normalizeSearchText(
      `${item.title} ${item.category} ${item.location} ${item.description} ${item.custodyLocation ?? ''}`,
    );

    return matchesFilter && searchableText.includes(normalizedQuery);
  });
}

export function shouldProtectItemPhoto(
  item: Pick<CampusItem, 'kind' | 'isMine'>,
  revealMinePhoto = false,
) {
  if (item.kind !== 'found') return false;
  return !item.isMine || !revealMinePhoto;
}

export function validateNewCampusItem(
  input: NewItemValidationInput,
): NewItemValidationResult {
  if (input.title.trim().length < 3) {
    return { valid: false, error: 'Escreva um nome curto para o objeto.' };
  }

  if (input.location.trim().length < 3) {
    return { valid: false, error: 'Informe onde o item foi perdido ou encontrado.' };
  }

  if (input.kind === 'found') {
    if (!input.photoUri?.trim()) {
      return {
        valid: false,
        error: 'Adicione uma foto do item para comprovar que você o encontrou.',
      };
    }

    if ((input.verificationHint?.trim().length ?? 0) < 3) {
      return {
        valid: false,
        error: 'Informe um detalhe oculto para confirmar o verdadeiro dono na entrega.',
      };
    }
  }

  return { valid: true };
}
