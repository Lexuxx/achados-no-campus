import type { CampusItem, ItemKind } from '../types/item';

export type ItemListFilter = 'all' | ItemKind;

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
    const searchableText = normalizeSearchText(
      `${item.title} ${item.category} ${item.location} ${item.description}`,
    );

    return matchesFilter && searchableText.includes(normalizedQuery);
  });
}
