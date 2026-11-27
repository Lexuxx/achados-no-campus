export const itemCategories = [
  'Eletrônicos',
  'Acessórios',
  'Chaves',
  'Material de estudo',
  'Garrafas',
  'Outros',
] as const;

export type ItemCategory = (typeof itemCategories)[number];
export type ItemKind = 'lost' | 'found';
export type ItemStatus = 'open' | 'resolved';

export type CampusItem = {
  id: string;
  title: string;
  kind: ItemKind;
  category: ItemCategory;
  location: string;
  description: string;
  contact: string;
  createdAt: string;
  status: ItemStatus;
  isMine: boolean;
};

export type NewCampusItem = Pick<
  CampusItem,
  'title' | 'kind' | 'category' | 'location' | 'description' | 'contact'
>;
