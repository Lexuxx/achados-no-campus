import { describe, expect, it } from '@jest/globals';

import { demoItems } from '../data/demo-items';
import { filterCampusItems } from './items';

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
});
