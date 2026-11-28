export const itemCategories = [
  'Eletrônicos',
  'Acessórios',
  'Chaves',
  'Material de estudo',
  'Garrafas',
  'Outros',
] as const;

export const itemCustodyOptions = [
  'Comigo',
  'Portaria',
  'Biblioteca',
  'Cantina',
  'Secretaria',
] as const;

export type ItemCategory = (typeof itemCategories)[number];
export type ItemCustody = (typeof itemCustodyOptions)[number];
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
  photoUri?: string;
  verificationHint?: string;
  custodyLocation?: ItemCustody;
};

export type NewCampusItem = Pick<
  CampusItem,
  | 'title'
  | 'kind'
  | 'category'
  | 'location'
  | 'description'
  | 'contact'
  | 'photoUri'
  | 'verificationHint'
  | 'custodyLocation'
>;
