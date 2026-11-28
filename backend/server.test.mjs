import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

import { createAppServer } from './server.mjs';

const SAMPLE_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

describe('Achados no Campus SQLite backend', () => {
  let tempDir;
  let server;
  let baseUrl;

  before(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'achados-backend-'));
    server = createAppServer({
      dbPath: path.join(tempDir, 'test.db'),
      uploadsDir: path.join(tempDir, 'uploads'),
    });

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it('seeds demo items and reports health', async () => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.ok, true);
    assert.equal(health.itemsCount, 5);

    const listRes = await fetch(`${baseUrl}/api/items`, {
      headers: { 'X-Device-Id': 'device-b' },
    });
    assert.equal(listRes.status, 200);
    const { items } = await listRes.json();
    assert.equal(items.length, 5);
    assert.equal(items.every((item) => item.isMine === false), true);
  });

  it('stores a found item with photo on disk and hides verificationHint from other devices', async () => {
    const createRes = await fetch(`${baseUrl}/api/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Device-Id': 'device-a',
      },
      body: JSON.stringify({
        kind: 'found',
        title: 'Mochila preta',
        category: 'Acessórios',
        location: 'Bloco C · sala 102',
        description: 'Deixada perto do quadro.',
        contact: '@achou.campus',
        verificationHint: 'Chaveiro de foguete no bolso lateral',
        custodyLocation: 'Portaria',
        photoDataUrl: `data:image/png;base64,${SAMPLE_PNG_BASE64}`,
      }),
    });

    assert.equal(createRes.status, 201);
    const createdBody = await createRes.json();
    assert.equal(createdBody.item.isMine, true);
    assert.equal(createdBody.item.verificationHint, 'Chaveiro de foguete no bolso lateral');
    assert.equal(createdBody.item.custodyLocation, 'Portaria');
    assert.match(createdBody.item.photoUri, /^\/uploads\/item-.*\.png$/);

    // Verifica que a foto foi salva em disco e é servida por HTTP.
    const photoRes = await fetch(`${baseUrl}${createdBody.item.photoUri}`);
    assert.equal(photoRes.status, 200);
    assert.equal(photoRes.headers.get('content-type'), 'image/png');
    const photoBytes = Buffer.from(await photoRes.arrayBuffer());
    assert.deepEqual(photoBytes, Buffer.from(SAMPLE_PNG_BASE64, 'base64'));

    // Outro dispositivo vê o item e a URL da foto, mas não é dono e nunca recebe o gabarito oculto.
    const deviceBListRes = await fetch(`${baseUrl}/api/items`, {
      headers: { 'X-Device-Id': 'device-b' },
    });
    const deviceBList = await deviceBListRes.json();
    const sharedItemForB = deviceBList.items.find((item) => item.id === createdBody.item.id);
    assert.ok(sharedItemForB);
    assert.equal(sharedItemForB.isMine, false);
    assert.equal(sharedItemForB.verificationHint, undefined);
    assert.equal(sharedItemForB.photoUri, createdBody.item.photoUri);

    // Dispositivo B não pode resolver o aviso do dispositivo A.
    const forbiddenResolve = await fetch(`${baseUrl}/api/items/${createdBody.item.id}/resolve`, {
      method: 'PATCH',
      headers: { 'X-Device-Id': 'device-b' },
    });
    assert.equal(forbiddenResolve.status, 403);

    // Dispositivo A pode marcar como resolvido.
    const ownerResolve = await fetch(`${baseUrl}/api/items/${createdBody.item.id}/resolve`, {
      method: 'PATCH',
      headers: { 'X-Device-Id': 'device-a' },
    });
    assert.equal(ownerResolve.status, 200);
    const resolvedBody = await ownerResolve.json();
    assert.equal(resolvedBody.item.status, 'resolved');
    assert.equal(resolvedBody.item.isMine, true);
  });

  it('rejects found items missing photo or verificationHint', async () => {
    const res = await fetch(`${baseUrl}/api/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Device-Id': 'device-a',
      },
      body: JSON.stringify({
        kind: 'found',
        title: 'Guarda-chuva',
        category: 'Outros',
        location: 'Entrada principal',
        verificationHint: 'Cabo de madeira',
      }),
    });

    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.error, /foto/i);
  });
});
