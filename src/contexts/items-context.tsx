import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import { demoItems } from '@/data/demo-items';
import {
  createRemoteItem,
  fetchRemoteItems,
  resolveRemoteItem,
} from '@/services/items-api';
import type { CampusItem, NewCampusItem } from '@/types/item';
import { resolveApiBaseUrl, resolvePhotoUri } from '@/utils/api-config';
import { getOrCreateDeviceId } from '@/utils/device-id';
import { persistItemPhotoAsync, readPhotoAsDataUrlAsync } from '@/utils/item-photo';

const STORAGE_KEY = '@achados-no-campus/items-v1';

export type SyncMode = 'online' | 'local';

type ItemsContextValue = {
  items: CampusItem[];
  ready: boolean;
  refreshing: boolean;
  syncMode: SyncMode;
  syncError: string | null;
  refreshItems: (options?: { silent?: boolean }) => Promise<boolean>;
  addItem: (item: NewCampusItem, photoBase64?: string | null) => Promise<void>;
  resolveItem: (id: string) => Promise<void>;
};

const ItemsContext = createContext<ItemsContextValue | null>(null);

function normalizeServerItems(
  items: CampusItem[],
  apiBaseUrl: string | null,
): CampusItem[] {
  return items.map((item) => ({
    ...item,
    photoUri: resolvePhotoUri(item.photoUri, apiBaseUrl),
  }));
}

export function ItemsProvider({ children }: PropsWithChildren) {
  const apiBaseUrl = useMemo(() => resolveApiBaseUrl(), []);
  const [items, setItems] = useState<CampusItem[]>(demoItems);
  const [ready, setReady] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [syncMode, setSyncMode] = useState<SyncMode>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const deviceIdRef = useRef<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const ensureDeviceId = useCallback(async () => {
    if (deviceIdRef.current) return deviceIdRef.current;
    const id = await getOrCreateDeviceId();
    deviceIdRef.current = id;
    return id;
  }, []);

  const persistCache = useCallback((nextItems: CampusItem[]) => {
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems)).catch(() => {
      // O app continua utilizável na sessão atual se o aparelho não puder gravar o cache.
    });
  }, []);

  const refreshItems = useCallback(
    async (options?: { silent?: boolean }): Promise<boolean> => {
      const silent = options?.silent ?? false;

      if (!apiBaseUrl) {
        if (mountedRef.current) {
          setSyncMode('local');
          setSyncError(null);
        }
        return false;
      }

      if (!silent && mountedRef.current) {
        setRefreshing(true);
      }

      try {
        const deviceId = await ensureDeviceId();
        const remoteItems = await fetchRemoteItems(apiBaseUrl, deviceId);
        const normalized = normalizeServerItems(remoteItems, apiBaseUrl);
        if (mountedRef.current) {
          setItems(normalized);
          setSyncMode('online');
          setSyncError(null);
        }
        persistCache(normalized);
        return true;
      } catch {
        if (mountedRef.current) {
          setSyncMode('local');
          setSyncError('Sem conexão com o servidor no momento.');
        }
        return false;
      } finally {
        if (!silent && mountedRef.current) {
          setRefreshing(false);
        }
      }
    },
    [apiBaseUrl, ensureDeviceId, persistCache],
  );

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      await ensureDeviceId();

      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored && active) {
          const parsed: unknown = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setItems(normalizeServerItems(parsed as CampusItem[], apiBaseUrl));
          }
        }
      } catch {
        // A lista de demonstração continua disponível se o cache local estiver inválido.
      }

      if (apiBaseUrl && active) {
        await refreshItems({ silent: true });
      }

      if (active) {
        setReady(true);
      }
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, [apiBaseUrl, ensureDeviceId, refreshItems]);

  const addItem = useCallback(
    async (item: NewCampusItem, photoBase64?: string | null) => {
      if (apiBaseUrl) {
        const deviceId = await ensureDeviceId();
        const photoDataUrl = item.photoUri
          ? await readPhotoAsDataUrlAsync(item.photoUri, photoBase64)
          : undefined;
        const created = await createRemoteItem(apiBaseUrl, deviceId, item, photoDataUrl);
        const [normalized] = normalizeServerItems([created], apiBaseUrl);

        if (mountedRef.current) {
          setSyncMode('online');
          setSyncError(null);
          setItems((current) => {
            const next = [normalized, ...current.filter((entry) => entry.id !== normalized.id)];
            persistCache(next);
            return next;
          });
        }
        return;
      }

      const savedPhotoUri = item.photoUri ? await persistItemPhotoAsync(item.photoUri) : undefined;
      const newItem: CampusItem = {
        ...item,
        photoUri: savedPhotoUri,
        id: `local-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'open',
        isMine: true,
      };
      if (mountedRef.current) {
        setItems((current) => {
          const next = [newItem, ...current];
          persistCache(next);
          return next;
        });
      }
    },
    [apiBaseUrl, ensureDeviceId, persistCache],
  );

  const resolveItem = useCallback(
    async (id: string) => {
      if (apiBaseUrl) {
        const deviceId = await ensureDeviceId();
        const updated = await resolveRemoteItem(apiBaseUrl, deviceId, id);
        const [normalized] = normalizeServerItems([updated], apiBaseUrl);
        if (mountedRef.current) {
          setSyncMode('online');
          setSyncError(null);
          setItems((current) => {
            const next = current.map((item) => (item.id === id ? normalized : item));
            persistCache(next);
            return next;
          });
        }
        return;
      }

      if (mountedRef.current) {
        setItems((current) => {
          const next = current.map((item) =>
            item.id === id ? { ...item, status: 'resolved' as const } : item,
          );
          persistCache(next);
          return next;
        });
      }
    },
    [apiBaseUrl, ensureDeviceId, persistCache],
  );

  const value = useMemo(
    () => ({
      items,
      ready,
      refreshing,
      syncMode,
      syncError,
      refreshItems,
      addItem,
      resolveItem,
    }),
    [items, ready, refreshing, syncMode, syncError, refreshItems, addItem, resolveItem],
  );

  return <ItemsContext.Provider value={value}>{children}</ItemsContext.Provider>;
}

export function useItems() {
  const context = useContext(ItemsContext);
  if (!context) throw new Error('useItems deve ser usado dentro de ItemsProvider.');
  return context;
}
