import React, { useMemo, useState } from 'react';
import { X, Search, Trash2, Bookmark, Copy, Download, Upload } from 'lucide-react';
import { CALCULATOR_MODES, type CalcModeId, type HistoryEntry, type ThemeId } from '../../types';
import { useCalc } from '../../context/CalcContext';
import { copyToClipboard, downloadCSV, downloadJSON } from '../../utils/export';
import { ModeIcon } from '../ModeIcon';

export const GlobalSearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, setActiveMode } = useCalc();
  const [query, setQuery] = useState('');

  const items = useMemo(() => {
    const all = [
      { id: 'dashboard' as CalcModeId, label: 'Dashboard', description: 'Workspace overview and quick evaluator' },
      ...CALCULATOR_MODES.map((m) => ({ id: m.id, label: m.label, description: m.description })),
      { id: 'formulas' as CalcModeId, label: 'Formula Library', description: 'Searchable math, physics, and finance formulas' },
      { id: 'notebooks' as CalcModeId, label: 'Notebooks', description: 'Saved study notes and calculations' },
    ];
    const q = query.trim().toLowerCase();
    return all.filter((it) => !q || it.label.toLowerCase().includes(q) || it.description.toLowerCase().includes(q));
  }, [query]);

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-[75] flex items-start justify-center pt-20 bg-black/50 p-4" onClick={() => setSearchOpen(false)}>
      <div className="cv-surface rounded-2xl w-full max-w-lg overflow-hidden shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--cv-border)]">
          <Search className="w-4 h-4 text-[var(--cv-text-subtle)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to calculator, formula library, or notebooks..."
            className="flex-1 bg-transparent text-sm outline-none text-[var(--cv-text)]"
          />
          <button type="button" onClick={() => setSearchOpen(false)} className="text-xs text-[var(--cv-text-subtle)]">Esc</button>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {items.map((it) => (
            <button
              key={it.id}
              type="button"
              onClick={() => { setActiveMode(it.id); setSearchOpen(false); setQuery(''); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[var(--cv-surface-muted)] text-left"
            >
              <ModeIcon id={it.id} className="w-4 h-4 text-[var(--cv-accent)] shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-medium text-[var(--cv-text)]">{it.label}</div>
                <div className="text-xs text-[var(--cv-text-subtle)] truncate">{it.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const SettingsModal: React.FC = () => {
  const { settingsOpen, setSettingsOpen, settings, updateSettings } = useCalc();
  if (!settingsOpen) return null;

  const themes: { id: ThemeId; label: string }[] = [
    { id: 'light', label: 'Light' },
    { id: 'dark', label: 'Dark' },
    { id: 'amoled', label: 'AMOLED' },
    { id: 'midnight', label: 'Midnight Blue' },
    { id: 'glass', label: 'Glass' },
    { id: 'minimal', label: 'Minimal' },
    { id: 'system', label: 'System' },
  ];

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/50 p-4" onClick={() => setSettingsOpen(false)}>
      <div className="cv-surface rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-5 space-y-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between pb-3 border-b border-[var(--cv-border)]">
          <h2 className="text-base font-semibold">Workspace Settings</h2>
          <button type="button" onClick={() => setSettingsOpen(false)} className="p-1 rounded hover:bg-[var(--cv-surface-muted)]"><X className="w-4 h-4" /></button>
        </div>

        <div className="space-y-2 text-xs">
          <div className="font-medium text-[var(--cv-text)]">Theme</div>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
            {themes.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => updateSettings({ theme: t.id })}
                className={`py-2 px-2 rounded-lg border text-xs font-medium ${
                  settings.theme === t.id ? 'bg-[var(--cv-accent)] text-[var(--cv-accent-text)] border-transparent' : 'cv-key'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs">
          <label className="space-y-1">
            <span>Accent Color</span>
            <input type="color" value={settings.accentColor} onChange={(e) => updateSettings({ accentColor: e.target.value })} className="w-full h-9 rounded-lg border border-[var(--cv-border)] cursor-pointer bg-transparent" />
          </label>
          <label className="space-y-1">
            <span>Decimal Precision ({settings.precision})</span>
            <input type="range" min={2} max={14} value={settings.precision} onChange={(e) => updateSettings({ precision: Number(e.target.value) })} className="w-full accent-[var(--cv-accent)] mt-2" />
          </label>
          <label className="space-y-1">
            <span>Angle Mode</span>
            <select value={settings.angleMode} onChange={(e) => updateSettings({ angleMode: e.target.value as typeof settings.angleMode })} className="cv-input w-full rounded-lg px-2 py-2">
              <option value="DEG">Degrees (DEG)</option>
              <option value="RAD">Radians (RAD)</option>
              <option value="GRAD">Gradians (GRAD)</option>
            </select>
          </label>
          <label className="space-y-1">
            <span>Number Format</span>
            <select value={settings.numberFormat} onChange={(e) => updateSettings({ numberFormat: e.target.value as typeof settings.numberFormat })} className="cv-input w-full rounded-lg px-2 py-2">
              <option value="standard">Standard</option>
              <option value="scientific">Scientific</option>
              <option value="engineering">Engineering</option>
            </select>
          </label>
          <label className="space-y-1">
            <span>Font Size</span>
            <select value={settings.fontSize} onChange={(e) => updateSettings({ fontSize: e.target.value as typeof settings.fontSize })} className="cv-input w-full rounded-lg px-2 py-2">
              <option value="sm">Small</option>
              <option value="md">Medium</option>
              <option value="lg">Large</option>
            </select>
          </label>
          <label className="space-y-1">
            <span>Button Size</span>
            <select value={settings.buttonSize} onChange={(e) => updateSettings({ buttonSize: e.target.value as typeof settings.buttonSize })} className="cv-input w-full rounded-lg px-2 py-2">
              <option value="compact">Compact</option>
              <option value="default">Default</option>
              <option value="large">Large</option>
            </select>
          </label>
          <label className="space-y-1">
            <span>Default Currency</span>
            <select value={settings.currency} onChange={(e) => updateSettings({ currency: e.target.value })} className="cv-input w-full rounded-lg px-2 py-2">
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="INR">INR (₹)</option>
            </select>
          </label>
        </div>

        <div className="space-y-2.5 text-xs pt-2 border-t border-[var(--cv-border)]">
          <label className="flex items-center justify-between">
            <span>Record calculation history (disable for Privacy Mode)</span>
            <input type="checkbox" checked={settings.recordHistory} onChange={(e) => updateSettings({ recordHistory: e.target.checked })} />
          </label>
          <label className="flex items-center justify-between">
            <span>Key click sound effects</span>
            <input type="checkbox" checked={settings.soundEffects} onChange={(e) => updateSettings({ soundEffects: e.target.checked })} />
          </label>
          <label className="flex items-center justify-between">
            <span>Reduce animations</span>
            <input type="checkbox" checked={settings.reduceMotion} onChange={(e) => updateSettings({ reduceMotion: e.target.checked })} />
          </label>
        </div>
      </div>
    </div>
  );
};

export const ShortcutsModal: React.FC = () => {
  const { shortcutsOpen, setShortcutsOpen } = useCalc();
  if (!shortcutsOpen) return null;
  const list = [
    ['Ctrl + K', 'Open global calculator search'],
    ['Enter', 'Evaluate current expression'],
    ['Escape', 'Clear calculation / close modal'],
    ['Backspace', 'Delete last character'],
    ['Ctrl + Z / Shift+Z', 'Undo / Redo (Standard)'],
    ['Alt + 1', 'Standard Calculator'],
    ['Alt + 2', 'Scientific Calculator'],
    ['Alt + 3', 'Graphing Calculator'],
    ['Alt + 4', 'Programmer Calculator'],
    ['Alt + 5', 'Equation Solver'],
    ['Alt + 6', 'Matrix Calculator'],
  ];
  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/50 p-4" onClick={() => setShortcutsOpen(false)}>
      <div className="cv-surface rounded-2xl w-full max-w-md p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between pb-2 border-b border-[var(--cv-border)]">
          <h2 className="text-base font-semibold">Keyboard Shortcuts</h2>
          <button type="button" onClick={() => setShortcutsOpen(false)} className="p-1 rounded hover:bg-[var(--cv-surface-muted)]"><X className="w-4 h-4" /></button>
        </div>
        <ul className="divide-y divide-[var(--cv-border)] text-xs">
          {list.map(([k, v]) => (
            <li key={k} className="py-2 flex items-center justify-between gap-2">
              <span className="text-[var(--cv-text-muted)]">{v}</span>
              <kbd className="font-mono px-2 py-0.5 rounded bg-[var(--cv-surface-muted)] border border-[var(--cv-border)] text-[11px]">{k}</kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export const HistoryDrawer: React.FC = () => {
  const {
    historyOpen, setHistoryOpen, history, toggleBookmarkHistory, deleteHistory,
    clearHistory, importHistory, sendToActive, setActiveMode, notify,
  } = useCalc();
  const [search, setSearch] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  if (!historyOpen) return null;

  const filtered = history.filter(
    (e) =>
      !search.trim() ||
      e.expression.toLowerCase().includes(search.toLowerCase()) ||
      e.modeLabel.toLowerCase().includes(search.toLowerCase())
  );

  const handleImport = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          importHistory(parsed as HistoryEntry[]);
        } else {
          notify('Invalid JSON history file', 'error');
        }
      } catch {
        notify('Could not parse imported file', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-[70] flex justify-end bg-black/40" onClick={() => setHistoryOpen(false)}>
      <aside className="cv-surface w-full max-w-sm h-full flex flex-col p-4 space-y-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between pb-2 border-b border-[var(--cv-border)]">
          <h2 className="text-sm font-semibold">Calculation History ({history.length})</h2>
          <button type="button" onClick={() => setHistoryOpen(false)} className="p-1 rounded hover:bg-[var(--cv-surface-muted)]"><X className="w-4 h-4" /></button>
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search history..."
          className="cv-input rounded-lg px-3 py-1.5 text-xs"
        />

        <div className="flex items-center gap-1.5 text-xs">
          <button type="button" onClick={() => downloadCSV('calcverse-history.csv', ['Mode', 'Expression', 'Result', 'Time'], history.map((h) => [h.modeLabel, h.expression, h.result, new Date(h.timestamp).toISOString()]))} className="cv-key px-2 py-1 rounded inline-flex items-center gap-1"><Download className="w-3 h-3" /> CSV</button>
          <button type="button" onClick={() => downloadJSON('calcverse-history.json', history)} className="cv-key px-2 py-1 rounded">JSON</button>
          <label className="cv-key px-2 py-1 rounded inline-flex items-center gap-1 cursor-pointer">
            <Upload className="w-3 h-3" /> Import
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          {history.length > 0 && (
            <button type="button" onClick={() => setConfirmClear(true)} className="ml-auto text-red-500 hover:underline">Clear</button>
          )}
        </div>

        {confirmClear && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs space-y-2">
            <p className="text-red-600 dark:text-red-400 font-medium">Permanently delete all saved history?</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => { clearHistory(); setConfirmClear(false); }} className="px-3 py-1 rounded bg-red-600 text-white font-semibold">Confirm</button>
              <button type="button" onClick={() => setConfirmClear(false)} className="cv-key px-3 py-1 rounded">Cancel</button>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto divide-y divide-[var(--cv-border)]">
          {filtered.length === 0 ? (
            <p className="text-xs text-[var(--cv-text-subtle)] py-8 text-center">No saved calculations yet.</p>
          ) : (
            filtered.map((item) => (
              <div key={item.id} className="py-2.5 space-y-1 text-xs">
                <div className="flex items-center justify-between text-[11px] text-[var(--cv-text-subtle)]">
                  <span>{item.modeLabel} · {new Date(item.timestamp).toLocaleTimeString()}</span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => toggleBookmarkHistory(item.id)} className={item.bookmarked ? 'text-amber-500' : ''} aria-label="Bookmark"><Bookmark className="w-3 h-3" fill={item.bookmarked ? 'currentColor' : 'none'} /></button>
                    <button type="button" onClick={async () => { await copyToClipboard(item.result); notify('Copied result', 'success'); }} aria-label="Copy"><Copy className="w-3 h-3" /></button>
                    <button type="button" onClick={() => deleteHistory(item.id)} className="hover:text-red-500" aria-label="Delete"><Trash2 className="w-3 h-3" /></button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => { sendToActive(item.expression); setActiveMode('standard'); setHistoryOpen(false); }}
                  className="w-full text-left"
                >
                  <div className="font-mono text-[var(--cv-text-muted)] truncate">{item.expression}</div>
                  <div className="font-mono font-semibold text-sm text-[var(--cv-text)]">= {item.result}</div>
                </button>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};
