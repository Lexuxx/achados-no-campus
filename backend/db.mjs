import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { DEMO_ITEMS_SEED } from './seed-items.mjs';

export const ALLOWED_CATEGORIES = new Set([
  'Eletrônicos',
  'Acessórios',
  'Chaves',
  'Material de estudo',
  'Garrafas',
  'Outros',
]);

export const ALLOWED_CUSTODIES = new Set([
  'Comigo',
  'Portaria',
  'Biblioteca',
  'Cantina',
  'Secretaria',
]);

const DEMO_OWNER_ID = 'demo-seed';

function toClientItem(row, deviceId) {
  const isMine = Boolean(deviceId && row.owner_device_id === deviceId);

  return {
    id: row.id,
    title: row.title,
    kind: row.kind,
    category: row.category,
    location: row.location,
    description: row.description,
    contact: row.contact,
    createdAt: row.created_at,
    status: row.status,
    isMine,
    ...(row.photo_path ? { photoUri: row.photo_path } : {}),
    ...(isMine && row.verification_hint ? { verificationHint: row.verification_hint } : {}),
    ...(row.custody_location ? { custodyLocation: row.custody_location } : {}),
  };
}

export function openItemsDatabase(dbPath) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('lost', 'found')),
      category TEXT NOT NULL,
      location TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      contact TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
      owner_device_id TEXT NOT NULL,
      photo_path TEXT,
      verification_hint TEXT,
      custody_location TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_items_created_at ON items (created_at DESC);
  `);

  const countRow = db.prepare('SELECT COUNT(*) AS count FROM items').get();
  if ((countRow?.count ?? 0) === 0) {
    const insertSeed = db.prepare(`
      INSERT INTO items (
        id, title, kind, category, location, description, contact,
        created_at, status, owner_device_id, photo_path, verification_hint, custody_location
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const now = Date.now();
    for (const seed of DEMO_ITEMS_SEED) {
      const createdAt = new Date(now - seed.offsetMinutes * 60 * 1000).toISOString();
      insertSeed.run(
        seed.id,
        seed.title,
        seed.kind,
        seed.category,
        seed.location,
        seed.description,
        seed.contact,
        createdAt,
        seed.status,
        DEMO_OWNER_ID,
        seed.photoPath,
        seed.verificationHint,
        seed.custodyLocation,
      );
    }
  }

  const selectAllStmt = db.prepare(`
    SELECT id, title, kind, category, location, description, contact,
           created_at, status, owner_device_id, photo_path, verification_hint, custody_location
    FROM items
    ORDER BY created_at DESC, rowid ASC
  `);

  const selectByIdStmt = db.prepare(`
    SELECT id, title, kind, category, location, description, contact,
           created_at, status, owner_device_id, photo_path, verification_hint, custody_location
    FROM items
    WHERE id = ?
  `);

  const insertItemStmt = db.prepare(`
    INSERT INTO items (
      id, title, kind, category, location, description, contact,
      created_at, status, owner_device_id, photo_path, verification_hint, custody_location
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, ?, ?)
  `);

  const resolveItemStmt = db.prepare(`
    UPDATE items SET status = 'resolved' WHERE id = ? AND owner_device_id = ?
  `);

  return {
    countItems() {
      return Number(db.prepare('SELECT COUNT(*) AS count FROM items').get()?.count ?? 0);
    },

    listItems(deviceId) {
      return selectAllStmt.all().map((row) => toClientItem(row, deviceId));
    },

    getItemById(id, deviceId) {
      const row = selectByIdStmt.get(id);
      return row ? toClientItem(row, deviceId) : null;
    },

    createItem({
      deviceId,
      title,
      kind,
      category,
      location,
      description,
      contact,
      photoPath,
      verificationHint,
      custodyLocation,
    }) {
      const id = `item-${Date.now()}-${randomUUID().slice(0, 8)}`;
      const createdAt = new Date().toISOString();
      insertItemStmt.run(
        id,
        title,
        kind,
        category,
        location,
        description,
        contact,
        createdAt,
        deviceId,
        photoPath ?? null,
        verificationHint ?? null,
        custodyLocation ?? null,
      );
      return toClientItem(selectByIdStmt.get(id), deviceId);
    },

    resolveItem(id, deviceId) {
      const existing = selectByIdStmt.get(id);
      if (!existing) {
        return { error: 'not_found' };
      }
      if (!deviceId || existing.owner_device_id !== deviceId) {
        return { error: 'forbidden' };
      }
      resolveItemStmt.run(id, deviceId);
      return { item: toClientItem(selectByIdStmt.get(id), deviceId) };
    },

    close() {
      db.close();
    },
  };
}
