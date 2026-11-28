import { describe, expect, it } from '@jest/globals';

import { demoItems } from '../data/demo-items';
import {
  filterCampusItems,
  shouldProtectItemPhoto,
  validateNewCampusItem,
} from './items';

describe('filterCampusItems', () => {
  it('returns every item when the query is empty and the filter is all', () => {
    expect(filterCampusItems(demoItems, 'all', '  ')).toHaveLength(demoItems.length);
  });

  it('filters lost and found items independently', () => {
    expect(filterCampusItems(demoItems, 'lost', '').map((item) => item.id)).toEqual([
      'demo-headphones',
      'demo-notebook',
    ]);
    expect(filterCampusItems(demoItems, 'found', '').map((item) => item.id)).toEqual([
      'demo-keys',
      'demo-wallet',
      'demo-bottle',
    ]);
  });

  it('searches title and location without case sensitivity and trims the query', () => {
    expect(filterCampusItems(demoItems, 'all', '  ELETRÔNICOS  ').map((item) => item.id)).toEqual([
      'demo-headphones',
    ]);
    expect(filterCampusItems(demoItems, 'all', 'BIBLIOTECA').map((item) => item.id)).toEqual([
      'demo-headphones',
    ]);
  });

  it('searches the description as well as the title and location', () => {
    expect(filterCampusItems(demoItems, 'all', 'marca azul').map((item) => item.id)).toEqual([
      'demo-headphones',
    ]);
  });

  it('returns no results when the selected kind and search term do not match', () => {
    expect(filterCampusItems(demoItems, 'lost', 'chaveiro')).toEqual([]);
  });

  it('preserves optional photoUri on matching items and never exposes verificationHint to search', () => {
    const itemsWithSecret = [
      {
        ...demoItems[1],
        id: 'local-found-1',
        photoUri: 'file:///documents/item-photos/chave.jpg',
        verificationHint: 'Adesivo secreto do curso',
        isMine: true,
      },
    ];

    expect(filterCampusItems(itemsWithSecret, 'found', 'chaveiro')).toEqual(itemsWithSecret);
    expect(filterCampusItems(itemsWithSecret, 'found', 'adesivo secreto')).toEqual([]);
  });
});

describe('shouldProtectItemPhoto', () => {
  it('keeps lost item photos visible regardless of ownership', () => {
    expect(shouldProtectItemPhoto({ kind: 'lost', isMine: false })).toBe(false);
    expect(shouldProtectItemPhoto({ kind: 'lost', isMine: true })).toBe(false);
  });

  it('always protects found item photos published by other people', () => {
    expect(shouldProtectItemPhoto({ kind: 'found', isMine: false })).toBe(true);
    expect(shouldProtectItemPhoto({ kind: 'found', isMine: false }, true)).toBe(true);
  });

  it('protects own found item photos on public surfaces unless author explicitly reveals them', () => {
    expect(shouldProtectItemPhoto({ kind: 'found', isMine: true })).toBe(true);
    expect(shouldProtectItemPhoto({ kind: 'found', isMine: true }, false)).toBe(true);
    expect(shouldProtectItemPhoto({ kind: 'found', isMine: true }, true)).toBe(false);
  });
});

describe('validateNewCampusItem', () => {
  it('allows lost items without photo or hidden verification hint', () => {
    expect(
      validateNewCampusItem({
        kind: 'lost',
        title: 'Fone sem fio',
        location: 'Biblioteca',
      }),
    ).toEqual({ valid: true });
  });

  it('requires title and location with at least 3 trimmed characters', () => {
    expect(
      validateNewCampusItem({
        kind: 'lost',
        title: '  ab  ',
        location: 'Biblioteca',
      }),
    ).toEqual({ valid: false, error: 'Escreva um nome curto para o objeto.' });

    expect(
      validateNewCampusItem({
        kind: 'lost',
        title: 'Caderno',
        location: '  B1 ',
      }),
    ).toEqual({ valid: false, error: 'Informe onde o item foi perdido ou encontrado.' });
  });

  it('requires both a photo and a hidden verification hint for found items', () => {
    expect(
      validateNewCampusItem({
        kind: 'found',
        title: 'Garrafa térmica',
        location: 'Quadra coberta',
      }),
    ).toEqual({
      valid: false,
      error: 'Adicione uma foto do item para comprovar que você o encontrou.',
    });

    expect(
      validateNewCampusItem({
        kind: 'found',
        title: 'Garrafa térmica',
        location: 'Quadra coberta',
        photoUri: 'file:///documents/item-photos/garrafa.jpg',
      }),
    ).toEqual({
      valid: false,
      error: 'Informe um detalhe oculto para confirmar o verdadeiro dono na entrega.',
    });

    expect(
      validateNewCampusItem({
        kind: 'found',
        title: 'Garrafa térmica',
        location: 'Quadra coberta',
        photoUri: 'file:///documents/item-photos/garrafa.jpg',
        verificationHint: '  ',
      }),
    ).toEqual({
      valid: false,
      error: 'Informe um detalhe oculto para confirmar o verdadeiro dono na entrega.',
    });

    expect(
      validateNewCampusItem({
        kind: 'found',
        title: 'Garrafa térmica',
        location: 'Quadra coberta',
        photoUri: 'file:///documents/item-photos/garrafa.jpg',
        verificationHint: 'Tem adesivo de foguete na tampa',
      }),
    ).toEqual({ valid: true });
  });
});
