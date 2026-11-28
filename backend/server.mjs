import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ALLOWED_CATEGORIES,
  ALLOWED_CUSTODIES,
  openItemsDatabase,
} from './db.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DB_PATH = path.join(__dirname, 'data', 'achados.db');
const DEFAULT_UPLOADS_DIR = path.join(__dirname, 'uploads');
const MAX_JSON_BODY_BYTES = 16 * 1024 * 1024;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/heic': '.heic',
};

const EXT_TO_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.heic': 'image/heic',
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Device-Id');
}

async function readJsonBody(req) {
  const chunks = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    totalBytes += chunk.length;
    if (totalBytes > MAX_JSON_BODY_BYTES) {
      const error = new Error('Payload muito grande.');
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }

  const text = Buffer.concat(chunks).toString('utf8').trim();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    const error = new Error('JSON inválido.');
    error.statusCode = 400;
    throw error;
  }
}

function decodePhotoDataUrl(photoDataUrl) {
  if (typeof photoDataUrl !== 'string' || !photoDataUrl.trim()) {
    return null;
  }

  const trimmed = photoDataUrl.trim();
  const dataUrlMatch = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/.exec(trimmed);

  let mimeType = 'image/jpeg';
  let base64Payload = trimmed;

  if (dataUrlMatch) {
    mimeType = dataUrlMatch[1].toLowerCase();
    base64Payload = dataUrlMatch[2];
  } else if (!/^[A-Za-z0-9+/=\s]+$/.test(trimmed)) {
    const error = new Error('Formato de imagem inválido.');
    error.statusCode = 400;
    throw error;
  }

  const ext = MIME_TO_EXT[mimeType] ?? '.jpg';
  const buffer = Buffer.from(base64Payload.replace(/\s+/g, ''), 'base64');

  if (buffer.length === 0) {
    const error = new Error('Arquivo de foto vazio.');
    error.statusCode = 400;
    throw error;
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    const error = new Error('A foto excede o limite de 10 MB.');
    error.statusCode = 413;
    throw error;
  }

  return { buffer, ext };
}

function validateCreatePayload(body) {
  const kind = body.kind;
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const location = typeof body.location === 'string' ? body.location.trim() : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const contact = typeof body.contact === 'string' ? body.contact.trim() : '';
  const verificationHint =
    typeof body.verificationHint === 'string' ? body.verificationHint.trim() : '';
  const custodyLocation =
    typeof body.custodyLocation === 'string' ? body.custodyLocation.trim() : '';
  const photoDataUrl = typeof body.photoDataUrl === 'string' ? body.photoDataUrl : '';

  if (kind !== 'lost' && kind !== 'found') {
    return { valid: false, error: 'Tipo do aviso inválido.' };
  }
  if (!ALLOWED_CATEGORIES.has(category)) {
    return { valid: false, error: 'Categoria inválida.' };
  }
  if (title.length < 3) {
    return { valid: false, error: 'Escreva um nome curto para o objeto.' };
  }
  if (location.length < 3) {
    return { valid: false, error: 'Informe onde o item foi perdido ou encontrado.' };
  }

  const decodedPhoto = decodePhotoDataUrl(photoDataUrl);
  if (kind === 'found') {
    if (!decodedPhoto) {
      return {
        valid: false,
        error: 'Adicione uma foto do item para comprovar que você o encontrou.',
      };
    }
    if (verificationHint.length < 3) {
      return {
        valid: false,
        error: 'Informe um detalhe oculto para confirmar o verdadeiro dono na entrega.',
      };
    }
  }

  const normalizedCustody =
    kind === 'found' && ALLOWED_CUSTODIES.has(custodyLocation) ? custodyLocation : undefined;

  return {
    valid: true,
    data: {
      kind,
      title,
      category,
      location,
      description,
      contact,
      decodedPhoto,
      verificationHint: kind === 'found' ? verificationHint : undefined,
      custodyLocation: normalizedCustody,
    },
  };
}

export function createAppServer({
  dbPath = process.env.SQLITE_DB_PATH || DEFAULT_DB_PATH,
  uploadsDir = process.env.UPLOADS_DIR || DEFAULT_UPLOADS_DIR,
} = {}) {
  const store = openItemsDatabase(dbPath);
  const resolvedUploadsDir = path.resolve(uploadsDir);

  const server = http.createServer(async (req, res) => {
    setCorsHeaders(res);

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const requestUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = requestUrl.pathname;
    const rawDeviceId = req.headers['x-device-id'];
    const deviceId =
      typeof rawDeviceId === 'string' && rawDeviceId.trim().length > 0
        ? rawDeviceId.trim().slice(0, 128)
        : '';

    try {
      if (req.method === 'GET' && pathname === '/api/health') {
        sendJson(res, 200, {
          ok: true,
          service: 'achados-no-campus-api',
          itemsCount: store.countItems(),
        });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/items') {
        sendJson(res, 200, { items: store.listItems(deviceId) });
        return;
      }

      const itemDetailMatch = /^\/api\/items\/([a-zA-Z0-9_-]+)$/.exec(pathname);
      if (req.method === 'GET' && itemDetailMatch) {
        const item = store.getItemById(itemDetailMatch[1], deviceId);
        if (!item) {
          sendJson(res, 404, { error: 'Aviso não encontrado.' });
          return;
        }
        sendJson(res, 200, { item });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/items') {
        if (!deviceId) {
          sendJson(res, 400, { error: 'Cabeçalho X-Device-Id obrigatório.' });
          return;
        }

        const body = await readJsonBody(req);
        const validation = validateCreatePayload(body);
        if (!validation.valid) {
          sendJson(res, 400, { error: validation.error });
          return;
        }

        let photoPath;
        if (validation.data.decodedPhoto) {
          await fs.mkdir(resolvedUploadsDir, { recursive: true });
          const filename = `item-${Date.now()}-${randomUUID().slice(0, 8)}${validation.data.decodedPhoto.ext}`;
          const filePath = path.join(resolvedUploadsDir, filename);
          await fs.writeFile(filePath, validation.data.decodedPhoto.buffer);
          photoPath = `/uploads/${filename}`;
        }

        const created = store.createItem({
          deviceId,
          title: validation.data.title,
          kind: validation.data.kind,
          category: validation.data.category,
          location: validation.data.location,
          description: validation.data.description,
          contact: validation.data.contact,
          photoPath,
          verificationHint: validation.data.verificationHint,
          custodyLocation: validation.data.custodyLocation,
        });

        sendJson(res, 201, { item: created });
        return;
      }

      const resolveMatch = /^\/api\/items\/([a-zA-Z0-9_-]+)\/resolve$/.exec(pathname);
      if ((req.method === 'PATCH' || req.method === 'POST') && resolveMatch) {
        const result = store.resolveItem(resolveMatch[1], deviceId);
        if (result.error === 'not_found') {
          sendJson(res, 404, { error: 'Aviso não encontrado.' });
          return;
        }
        if (result.error === 'forbidden') {
          sendJson(res, 403, { error: 'Apenas o autor do aviso pode marcá-lo como resolvido.' });
          return;
        }
        sendJson(res, 200, { item: result.item });
        return;
      }

      const uploadMatch = /^\/uploads\/([a-zA-Z0-9._-]+)$/.exec(pathname);
      if (req.method === 'GET' && uploadMatch) {
        const filename = path.basename(uploadMatch[1]);
        const targetPath = path.resolve(resolvedUploadsDir, filename);
        if (!targetPath.startsWith(`${resolvedUploadsDir}${path.sep}`)) {
          sendJson(res, 403, { error: 'Acesso negado.' });
          return;
        }

        try {
          const data = await fs.readFile(targetPath);
          const ext = path.extname(filename).toLowerCase();
          res.writeHead(200, {
            'Content-Type': EXT_TO_MIME[ext] ?? 'application/octet-stream',
            'Cache-Control': 'public, max-age=31536000',
          });
          res.end(data);
        } catch {
          sendJson(res, 404, { error: 'Foto não encontrada.' });
        }
        return;
      }

      sendJson(res, 404, { error: 'Rota não encontrada.' });
    } catch (error) {
      const statusCode = error?.statusCode ?? 500;
      const message = statusCode < 500 ? error.message : 'Erro interno no servidor.';
      sendJson(res, statusCode, { error: message });
    }
  });

  server.on('close', () => {
    store.close();
  });

  return server;
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntrypoint) {
  const port = Number(process.env.BACKEND_PORT || process.env.PORT || 8000);
  const host = process.env.BACKEND_HOST || '0.0.0.0';
  const server = createAppServer();

  server.listen(port, host, () => {
    console.log(`API Achados no Campus (SQLite) ouvindo em http://${host}:${port}`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
