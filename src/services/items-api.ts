import type { CampusItem, NewCampusItem } from '@/types/item';

const DEFAULT_TIMEOUT_MS = 15000;
const UPLOAD_TIMEOUT_MS = 30000;

async function requestJson<T>(
  url: string,
  deviceId: string,
  init?: RequestInit,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'X-Device-Id': deviceId,
        ...(init?.headers ?? {}),
      },
    });

    const text = await response.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }

    if (!response.ok) {
      const serverError =
        parsed && typeof parsed === 'object' && 'error' in parsed && typeof parsed.error === 'string'
          ? parsed.error
          : `Erro ${response.status} ao conectar com o servidor.`;
      throw new Error(serverError);
    }

    return parsed as T;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('O servidor demorou para responder. Tente novamente.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchRemoteItems(
  baseUrl: string,
  deviceId: string,
): Promise<CampusItem[]> {
  const data = await requestJson<{ items: CampusItem[] }>(`${baseUrl}/api/items`, deviceId);
  return Array.isArray(data.items) ? data.items : [];
}

export async function createRemoteItem(
  baseUrl: string,
  deviceId: string,
  item: NewCampusItem,
  photoDataUrl?: string,
): Promise<CampusItem> {
  const data = await requestJson<{ item: CampusItem }>(
    `${baseUrl}/api/items`,
    deviceId,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: item.title,
        kind: item.kind,
        category: item.category,
        location: item.location,
        description: item.description,
        contact: item.contact,
        verificationHint: item.verificationHint,
        custodyLocation: item.custodyLocation,
        ...(photoDataUrl ? { photoDataUrl } : {}),
      }),
    },
    photoDataUrl ? UPLOAD_TIMEOUT_MS : DEFAULT_TIMEOUT_MS,
  );
  return data.item;
}

export async function resolveRemoteItem(
  baseUrl: string,
  deviceId: string,
  id: string,
): Promise<CampusItem> {
  const data = await requestJson<{ item: CampusItem }>(
    `${baseUrl}/api/items/${encodeURIComponent(id)}/resolve`,
    deviceId,
    { method: 'PATCH' },
  );
  return data.item;
}
