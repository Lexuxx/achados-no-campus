import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { demoItems } from '@/data/demo-items';
import type { CampusItem, NewCampusItem } from '@/types/item';

const STORAGE_KEY = '@achados-no-campus/items-v1';

type ItemsContextValue = {
  items: CampusItem[];
  ready: boolean;
  addItem: (item: NewCampusItem) => void;
  resolveItem: (id: string) => void;
};

const ItemsContext = createContext<ItemsContextValue | null>(null);

export function ItemsProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<CampusItem[]>(demoItems);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadItems() {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored && active) {
          const parsed: unknown = JSON.parse(stored);
          if (Array.isArray(parsed)) setItems(parsed as CampusItem[]);
        }
      } catch {
        // A lista de demonstração continua disponível se o cache local estiver inválido.
      } finally {
        if (active) setReady(true);
      }
    }

    void loadItems();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items)).catch(() => {
      // O app continua utilizável na sessão atual se o aparelho não puder gravar o cache.
    });
  }, [items, ready]);

  const addItem = useCallback((item: NewCampusItem) => {
    const newItem: CampusItem = {
      ...item,
      id: `local-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'open',
      isMine: true,
    };
    setItems((current) => [newItem, ...current]);
  }, []);

  const resolveItem = useCallback((id: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status: 'resolved' } : item,
      ),
    );
  }, []);

  const value = useMemo(
    () => ({ items, ready, addItem, resolveItem }),
    [items, ready, addItem, resolveItem],
  );

  return <ItemsContext.Provider value={value}>{children}</ItemsContext.Provider>;
}

export function useItems() {
  const context = useContext(ItemsContext);
  if (!context) throw new Error('useItems deve ser usado dentro de ItemsProvider.');
  return context;
}
