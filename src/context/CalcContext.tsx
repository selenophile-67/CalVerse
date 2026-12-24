import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CALCULATOR_MODES,
  type AppSettings,
  type CalcModeId,
  type CustomFunction,
  type HistoryEntry,
  type MemoryItem,
  type Notebook,
} from '../types';
import { loadNotebooks, saveNotebooks, storage } from '../storage/db';

interface Toast {
  id: number;
  message: string;
  tone?: 'info' | 'success' | 'error';
}

interface CalcContextValue {
  activeMode: CalcModeId;
  setActiveMode: (mode: CalcModeId) => void;
  splitMode: CalcModeId | null;
  setSplitMode: (mode: CalcModeId | null) => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  history: HistoryEntry[];
  addHistory: (mode: CalcModeId, expression: string, result: string) => void;
  toggleBookmarkHistory: (id: string) => void;
  deleteHistory: (id: string) => void;
  clearHistory: () => void;
  importHistory: (entries: HistoryEntry[]) => void;
  memory: MemoryItem[];
  memoryAdd: (value: number) => void;
  memorySub: (value: number) => void;
  memoryStore: (value: number, label?: string) => void;
  memoryClear: () => void;
  memoryDelete: (id: string) => void;
  memoryTotal: number;
  favorites: CalcModeId[];
  toggleFavorite: (id: CalcModeId) => void;
  recents: CalcModeId[];
  formulaBookmarks: string[];
  toggleFormulaBookmark: (id: string) => void;
  customFunctions: CustomFunction[];
  saveCustomFunction: (fn: CustomFunction) => void;
  deleteCustomFunction: (id: string) => void;
  notebooks: Notebook[];
  updateNotebooks: (next: Notebook[]) => void;
  addToNotebook: (title: string, expression: string, result: string) => void;
  floatingOpen: boolean;
  setFloatingOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (open: boolean) => void;
  voiceOpen: boolean;
  setVoiceOpen: (open: boolean) => void;
  historyOpen: boolean;
  setHistoryOpen: (open: boolean) => void;
  transferPayload: string | null;
  sendToActive: (value: string) => void;
  consumeTransfer: () => void;
  notify: (message: string, tone?: 'info' | 'success' | 'error') => void;
  playClick: () => void;
  lastAns: number;
  setLastAns: (v: number) => void;
}

const CalcContext = createContext<CalcContextValue | null>(null);

export const useCalc = () => {
  const ctx = useContext(CalcContext);
  if (!ctx) throw new Error('useCalc must be used within CalcProvider');
  return ctx;
};

let audioCtx: AudioContext | null = null;

export const CalcProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => storage.getSettings());
  const [activeMode, setActiveModeState] = useState<CalcModeId>(() => storage.getSettings().defaultMode || 'dashboard');
  const [splitMode, setSplitMode] = useState<CalcModeId | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(() => storage.getHistory());
  const [memory, setMemory] = useState<MemoryItem[]>(() => storage.getMemory());
  const [favorites, setFavorites] = useState<CalcModeId[]>(() => storage.getFavorites());
  const [recents, setRecents] = useState<CalcModeId[]>(() => storage.getRecents());
  const [formulaBookmarks, setFormulaBookmarks] = useState<string[]>(() => storage.getBookmarks());
  const [customFunctions, setCustomFunctions] = useState<CustomFunction[]>(() => storage.getCustomFunctions());
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [floatingOpen, setFloatingOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [transferPayload, setTransferPayload] = useState<string | null>(null);
  const [lastAns, setLastAns] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Load notebooks from IndexedDB on mount
  useEffect(() => {
    loadNotebooks().then((list) => {
      if (list.length > 0) {
        setNotebooks(list);
      } else {
        const starter: Notebook[] = [
          {
            id: 'nb-starter',
            title: 'Calculus Study Notes',
            section: 'Week 1',
            updatedAt: Date.now(),
            blocks: [
              { id: 'b1', type: 'note', title: 'Derivative Definition', content: 'Rate of change of a function with respect to x.' },
              { id: 'b2', type: 'formula', title: 'Power Rule', content: 'Differentiate polynomials quickly', latex: '\\frac{d}{dx}(x^n) = n x^{n-1}' },
              { id: 'b3', type: 'expression', title: 'Quick Check', content: 'sin(90) + log10(1000)', result: '4' },
            ],
          },
        ];
        setNotebooks(starter);
        saveNotebooks(starter);
      }
    });
  }, []);

  // Apply theme, accent, font size, button size, reduced motion to <html>
  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const resolvedDark =
      settings.theme === 'dark' ||
      settings.theme === 'amoled' ||
      settings.theme === 'midnight' ||
      (settings.theme === 'system' && prefersDark);

    root.classList.toggle('dark', resolvedDark);
    root.setAttribute('data-theme', settings.theme);
    root.setAttribute('data-font-size', settings.fontSize);
    root.setAttribute('data-btn-size', settings.buttonSize);
    root.classList.toggle('reduce-motion', settings.reduceMotion);

    if (settings.accentColor && settings.theme !== 'minimal') {
      root.style.setProperty('--cv-accent', settings.accentColor);
    } else {
      root.style.removeProperty('--cv-accent');
    }
  }, [settings]);

  const notify = useCallback((message: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const playClick = useCallback(() => {
    if (!settings.soundEffects) return;
    try {
      if (!audioCtx) audioCtx = new AudioContext();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 620;
      gain.gain.value = 0.03;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.035);
    } catch {
      // Ignore audio errors
    }
  }, [settings.soundEffects]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      storage.saveSettings(next);
      return next;
    });
  }, []);

  const setActiveMode = useCallback((mode: CalcModeId) => {
    setActiveModeState(mode);
    if (CALCULATOR_MODES.some((m) => m.id === mode)) {
      setRecents((prev) => {
        const next = [mode, ...prev.filter((id) => id !== mode)].slice(0, 6);
        storage.saveRecents(next);
        return next;
      });
    }
  }, []);

  const addHistory = useCallback(
    (mode: CalcModeId, expression: string, result: string) => {
      if (!settings.recordHistory) return;
      const meta = CALCULATOR_MODES.find((m) => m.id === mode);
      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        mode,
        modeLabel: meta?.shortLabel ?? mode,
        expression,
        result,
        timestamp: Date.now(),
      };
      setHistory((prev) => {
        const next = [entry, ...prev].slice(0, 500);
        storage.saveHistory(next);
        return next;
      });
    },
    [settings.recordHistory]
  );

  const toggleBookmarkHistory = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, bookmarked: !e.bookmarked } : e));
      storage.saveHistory(next);
      return next;
    });
  }, []);

  const deleteHistory = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.filter((e) => e.id !== id);
      storage.saveHistory(next);
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    storage.saveHistory([]);
    notify('Calculation history cleared', 'success');
  }, [notify]);

  const importHistory = useCallback((entries: HistoryEntry[]) => {
    setHistory((prev) => {
      const next = [...entries, ...prev].slice(0, 500);
      storage.saveHistory(next);
      return next;
    });
    notify(`Imported ${entries.length} history entries`, 'success');
  }, [notify]);

  const memoryTotal = memory.reduce((acc, m) => acc + m.value, 0);

  const memoryAdd = useCallback((value: number) => {
    if (!Number.isFinite(value)) return;
    setMemory((prev) => {
      let next: MemoryItem[];
      if (prev.length === 0) {
        next = [{ id: `${Date.now()}`, value, timestamp: Date.now() }];
      } else {
        next = [{ ...prev[0], value: prev[0].value + value, timestamp: Date.now() }, ...prev.slice(1)];
      }
      storage.saveMemory(next);
      return next;
    });
    notify(`Added ${value} to memory`, 'info');
  }, [notify]);

  const memorySub = useCallback((value: number) => {
    if (!Number.isFinite(value)) return;
    setMemory((prev) => {
      let next: MemoryItem[];
      if (prev.length === 0) {
        next = [{ id: `${Date.now()}`, value: -value, timestamp: Date.now() }];
      } else {
        next = [{ ...prev[0], value: prev[0].value - value, timestamp: Date.now() }, ...prev.slice(1)];
      }
      storage.saveMemory(next);
      return next;
    });
    notify(`Subtracted ${value} from memory`, 'info');
  }, [notify]);

  const memoryStore = useCallback((value: number, label?: string) => {
    if (!Number.isFinite(value)) return;
    setMemory((prev) => {
      const next = [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, value, label, timestamp: Date.now() }, ...prev];
      storage.saveMemory(next);
      return next;
    });
    notify(`Stored ${value} in memory`, 'success');
  }, [notify]);

  const memoryClear = useCallback(() => {
    setMemory([]);
    storage.saveMemory([]);
    notify('Memory cleared', 'info');
  }, [notify]);

  const memoryDelete = useCallback((id: string) => {
    setMemory((prev) => {
      const next = prev.filter((m) => m.id !== id);
      storage.saveMemory(next);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((id: CalcModeId) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      storage.saveFavorites(next);
      return next;
    });
  }, []);

  const toggleFormulaBookmark = useCallback((id: string) => {
    setFormulaBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      storage.saveBookmarks(next);
      return next;
    });
  }, []);

  const saveCustomFunction = useCallback((fn: CustomFunction) => {
    setCustomFunctions((prev) => {
      const exists = prev.some((f) => f.id === fn.id || f.name === fn.name);
      const next = exists
        ? prev.map((f) => (f.id === fn.id || f.name === fn.name ? fn : f))
        : [...prev, fn];
      storage.saveCustomFunctions(next);
      return next;
    });
    notify(`Saved function ${fn.name}(${fn.param})`, 'success');
  }, [notify]);

  const deleteCustomFunction = useCallback((id: string) => {
    setCustomFunctions((prev) => {
      const next = prev.filter((f) => f.id !== id);
      storage.saveCustomFunctions(next);
      return next;
    });
  }, []);

  const updateNotebooks = useCallback((next: Notebook[]) => {
    setNotebooks(next);
    saveNotebooks(next);
  }, []);

  const addToNotebook = useCallback((title: string, expression: string, result: string) => {
    setNotebooks((prev) => {
      const target = prev[0] ?? {
        id: `nb-${Date.now()}`,
        title: 'Quick Calculations',
        section: 'General',
        blocks: [],
        updatedAt: Date.now(),
      };
      const updated: Notebook = {
        ...target,
        updatedAt: Date.now(),
        blocks: [
          ...target.blocks,
          { id: `b-${Date.now()}`, type: 'expression', title, content: expression, result },
        ],
      };
      const next = prev.length ? [updated, ...prev.slice(1)] : [updated];
      saveNotebooks(next);
      return next;
    });
    notify('Saved to notebook', 'success');
  }, [notify]);

  const sendToActive = useCallback((value: string) => setTransferPayload(value), []);
  const consumeTransfer = useCallback(() => setTransferPayload(null), []);

  return (
    <CalcContext.Provider
      value={{
        activeMode, setActiveMode,
        splitMode, setSplitMode,
        settings, updateSettings,
        history, addHistory, toggleBookmarkHistory, deleteHistory, clearHistory, importHistory,
        memory, memoryAdd, memorySub, memoryStore, memoryClear, memoryDelete, memoryTotal,
        favorites, toggleFavorite, recents,
        formulaBookmarks, toggleFormulaBookmark,
        customFunctions, saveCustomFunction, deleteCustomFunction,
        notebooks, updateNotebooks, addToNotebook,
        floatingOpen, setFloatingOpen,
        searchOpen, setSearchOpen,
        settingsOpen, setSettingsOpen,
        shortcutsOpen, setShortcutsOpen,
        voiceOpen, setVoiceOpen,
        historyOpen, setHistoryOpen,
        transferPayload, sendToActive, consumeTransfer,
        notify, playClick,
        lastAns, setLastAns,
      }}
    >
      {children}
      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-[80] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            aria-live="polite"
            className={`px-3.5 py-2 rounded-lg text-xs font-medium shadow-md border ${
              t.tone === 'error'
                ? 'bg-red-600 text-white border-red-700'
                : t.tone === 'success'
                ? 'bg-emerald-700 text-white border-emerald-800'
                : 'bg-[var(--cv-text)] text-[var(--cv-surface)] border-transparent'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </CalcContext.Provider>
  );
};
