import { afterEach, describe, expect, it, jest } from '@jest/globals';

import {
  createRemoteItem,
  fetchRemoteItems,
  resolveRemoteItem,
} from './items-api';

describe('items-api', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('fetches items sending X-Device-Id header', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify({ items: [{ id: 'demo-1', title: 'Chave' }] }),
    } as Response);

    const items = await fetchRemoteItems('https://demo.exp.direct', 'dev-abc');

    expect(items).toEqual([{ id: 'demo-1', title: 'Chave' }]);
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://demo.exp.direct/api/items',
      expect.objectContaining({
        headers: expect.objectContaining({
          'X-Device-Id': 'dev-abc',
        }),
      }),
    );
  });

  it('creates and resolves items and surfaces backend error messages', async () => {
    jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        text: async () =>
          JSON.stringify({
            item: { id: 'item-99', title: 'Garrafa', status: 'open', isMine: true },
          }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        text: async () =>
          JSON.stringify({
            item: { id: 'item-99', title: 'Garrafa', status: 'resolved', isMine: true },
          }),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        status: 400,
        text: async () => JSON.stringify({ error: 'Detalhe oculto obrigatório.' }),
      } as Response);

    const created = await createRemoteItem(
      'https://demo.exp.direct',
      'dev-abc',
      {
        title: 'Garrafa',
        kind: 'found',
        category: 'Garrafas',
        location: 'Quadra',
        description: '',
        contact: '',
        verificationHint: 'Adesivo',
        custodyLocation: 'Portaria',
      },
      'data:image/png;base64,AAA',
    );
    expect(created.id).toBe('item-99');

    const resolved = await resolveRemoteItem('https://demo.exp.direct', 'dev-abc', 'item-99');
    expect(resolved.status).toBe('resolved');

    await expect(fetchRemoteItems('https://demo.exp.direct', 'dev-abc')).rejects.toThrow(
      'Detalhe oculto obrigatório.',
    );
  });
});
