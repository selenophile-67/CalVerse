import type { AppSettings, CalcModeId, CustomFunction, HistoryEntry, MemoryItem, Notebook } from '../types';
import { DEFAULT_SETTINGS } from '../types';

const KEYS = {
  settings: 'cv_settings_v1',
  history: 'cv_history_v1',
  memory: 'cv_memory_v1',
  favorites: 'cv_favorites_v1',
  recents: 'cv_recents_v1',
  bookmarks: 'cv_formula_bookmarks_v1',
  customFns: 'cv_custom_fns_v1',
  notebooks: 'cv_notebooks_v1',
  savedGraphs: 'cv_saved_graphs_v1',
  currencyCache: 'cv_currency_cache_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors gracefully
  }
}

export const storage = {
  getSettings: (): AppSettings => ({ ...DEFAULT_SETTINGS, ...safeRead<Partial<AppSettings>>(KEYS.settings, {}) }),
  saveSettings: (s: AppSettings) => safeWrite(KEYS.settings, s),

  getHistory: (): HistoryEntry[] => {
    const data = safeRead<unknown>(KEYS.history, []);
    return Array.isArray(data) ? (data as HistoryEntry[]) : [];
  },
  saveHistory: (list: HistoryEntry[]) => safeWrite(KEYS.history, list.slice(0, 500)),

  getMemory: (): MemoryItem[] => {
    const data = safeRead<unknown>(KEYS.memory, []);
    return Array.isArray(data) ? (data as MemoryItem[]) : [];
  },
  saveMemory: (list: MemoryItem[]) => safeWrite(KEYS.memory, list),

  getFavorites: (): CalcModeId[] => {
    const data = safeRead<unknown>(KEYS.favorites, ['standard', 'scientific', 'graphing', 'programmer']);
    return Array.isArray(data) ? (data as CalcModeId[]) : [];
  },
  saveFavorites: (list: CalcModeId[]) => safeWrite(KEYS.favorites, list),

  getRecents: (): CalcModeId[] => {
    const data = safeRead<unknown>(KEYS.recents, ['standard', 'scientific', 'graphing']);
    return Array.isArray(data) ? (data as CalcModeId[]) : [];
  },
  saveRecents: (list: CalcModeId[]) => safeWrite(KEYS.recents, list.slice(0, 6)),

  getBookmarks: (): string[] => {
    const data = safeRead<unknown>(KEYS.bookmarks, ['quad', 'ohm']);
    return Array.isArray(data) ? (data as string[]) : [];
  },
  saveBookmarks: (list: string[]) => safeWrite(KEYS.bookmarks, list),

  getCustomFunctions: (): CustomFunction[] => {
    const data = safeRead<unknown>(KEYS.customFns, [
      { id: 'fn-default', name: 'f', param: 'x', body: 'x^2 + 3*x + 5' },
    ]);
    return Array.isArray(data) ? (data as CustomFunction[]) : [];
  },
  saveCustomFunctions: (list: CustomFunction[]) => safeWrite(KEYS.customFns, list),

  getSavedGraphs: <T>(fallback: T): T => safeRead<T>(KEYS.savedGraphs, fallback),
  saveSavedGraphs: <T>(data: T) => safeWrite(KEYS.savedGraphs, data),

  getCurrencyCache: (): { base: string; rates: Record<string, number>; updatedAt: string; source: string } | null =>
    safeRead(KEYS.currencyCache, null),
  saveCurrencyCache: (cache: { base: string; rates: Record<string, number>; updatedAt: string; source: string }) =>
    safeWrite(KEYS.currencyCache, cache),
};

// IndexedDB for Mathematical Notebooks with localStorage fallback
const IDB_NAME = 'CalcVerseDB';
const IDB_STORE = 'notebooks';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadNotebooks(): Promise<Notebook[]> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).getAll();
      req.onsuccess = () => resolve((req.result as Notebook[]) ?? []);
      req.onerror = () => resolve(safeRead<Notebook[]>(KEYS.notebooks, []));
    });
  } catch {
    return safeRead<Notebook[]>(KEYS.notebooks, []);
  }
}

export async function saveNotebooks(notebooks: Notebook[]): Promise<void> {
  safeWrite(KEYS.notebooks, notebooks);
  try {
    const db = await openDB();
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    store.clear();
    for (const nb of notebooks) store.put(nb);
  } catch {
    // localStorage copy already updated
  }
}
