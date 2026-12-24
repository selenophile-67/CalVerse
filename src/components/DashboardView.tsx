import React, { useMemo, useState } from 'react';
import { ArrowRight, Star, Search, Calculator, Bookmark } from 'lucide-react';
import { CALCULATOR_MODES, type CalcModeMeta } from '../types';
import { useCalc } from '../context/CalcContext';
import { evaluateExpression } from '../core/mathEngine';
import { FORMULA_LIBRARY } from '../data/formulas';
import { ModeIcon } from './ModeIcon';

const CATEGORIES: Array<'All' | CalcModeMeta['category']> = [
  'All',
  'Core',
  'Advanced Math',
  'Science & Dev',
  'Everyday',
];

export const DashboardView: React.FC = () => {
  const {
    setActiveMode,
    favorites,
    toggleFavorite,
    recents,
    history,
    formulaBookmarks,
    notebooks,
    settings,
    customFunctions,
    lastAns,
    addHistory,
    setLastAns,
  } = useCalc();

  const [category, setCategory] = useState<'All' | CalcModeMeta['category']>('All');
  const [filterText, setFilterText] = useState('');
  const [quickExpr, setQuickExpr] = useState('');

  const quickResult = useMemo(() => {
    if (!quickExpr.trim()) return null;
    return evaluateExpression(quickExpr, {
      angleMode: settings.angleMode,
      precision: settings.precision,
      customFunctions,
      ans: lastAns,
    });
  }, [quickExpr, settings.angleMode, settings.precision, customFunctions, lastAns]);

  const filteredModes = useMemo(() => {
    return CALCULATOR_MODES.filter((m) => {
      const catOk = category === 'All' || m.category === category;
      const q = filterText.trim().toLowerCase();
      const textOk =
        !q || m.label.toLowerCase().includes(q) || m.description.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [category, filterText]);

  const favoriteModes = CALCULATOR_MODES.filter((m) => favorites.includes(m.id));
  const recentModes = recents
    .map((id) => CALCULATOR_MODES.find((m) => m.id === id))
    .filter(Boolean) as CalcModeMeta[];
  const bookmarkedFormulas = FORMULA_LIBRARY.filter((f) => formulaBookmarks.includes(f.id));

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickResult?.ok && quickResult.formatted !== undefined && quickResult.value !== undefined) {
      addHistory('scientific', quickExpr, quickResult.formatted);
      setLastAns(quickResult.value);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-10">
      {/* Header & Quick Calculation */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--cv-text)]">
              CalcVerse
            </h1>
            <p className="text-sm md:text-base text-[var(--cv-text-muted)] max-w-2xl">
              One calculator workspace for arithmetic, science, interactive graphing, programming, engineering, and finance — running entirely in your browser.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-[var(--cv-text-subtle)] shrink-0">
            <span>{CALCULATOR_MODES.length} Modes</span>
            <span aria-hidden="true">·</span>
            <span>{history.length} Saved</span>
            <span aria-hidden="true">·</span>
            <span>{notebooks.length} Notebooks</span>
          </div>
        </div>

        <form onSubmit={handleQuickSubmit} className="cv-surface rounded-xl p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="flex items-center gap-2.5 flex-1 px-2">
            <Calculator className="w-4 h-4 text-[var(--cv-text-subtle)] shrink-0" />
            <input
              type="text"
              value={quickExpr}
              onChange={(e) => setQuickExpr(e.target.value)}
              placeholder="Quick calculate: try (2+3)*4, sqrt(144), sin(90), or 0.1+0.2"
              className="w-full bg-transparent text-sm font-mono py-2 outline-none text-[var(--cv-text)] placeholder:text-[var(--cv-text-subtle)]"
              aria-label="Quick calculation input"
            />
          </div>
          <div className="flex items-center gap-3 px-2 sm:pr-1">
            {quickExpr.trim() && (
              <span
                className={`text-sm font-mono font-semibold tabular-nums whitespace-nowrap ${
                  quickResult?.ok ? 'text-[var(--cv-accent)]' : 'text-red-500'
                }`}
              >
                {quickResult?.ok ? `= ${quickResult.formatted}` : quickResult?.error}
              </span>
            )}
            <button
              type="submit"
              className="cv-key-primary px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Evaluate
            </button>
          </div>
        </form>
      </section>

      {/* Favorites & Recent Strip */}
      {(favoriteModes.length > 0 || recentModes.length > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[var(--cv-text)]">Favorite Calculators</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {favoriteModes.slice(0, 4).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveMode(m.id)}
                  className="cv-surface rounded-xl p-3 text-left hover:border-[var(--cv-accent)] transition-colors group"
                >
                  <ModeIcon id={m.id} className="w-4 h-4 text-[var(--cv-accent)] mb-2" />
                  <div className="text-xs font-semibold text-[var(--cv-text)] truncate">{m.shortLabel}</div>
                </button>
              ))}
              {favoriteModes.length === 0 && (
                <p className="col-span-full text-xs text-[var(--cv-text-subtle)]">
                  Star any calculator card below to pin it here.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[var(--cv-text)]">Recently Used</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {recentModes.slice(0, 4).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveMode(m.id)}
                  className="cv-surface rounded-xl p-3 text-left hover:border-[var(--cv-accent)] transition-colors"
                >
                  <ModeIcon id={m.id} className="w-4 h-4 text-[var(--cv-text-muted)] mb-2" />
                  <div className="text-xs font-semibold text-[var(--cv-text)] truncate">{m.shortLabel}</div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All Calculator Modes */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--cv-surface-muted)] overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  category === cat
                    ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-xs'
                    : 'text-[var(--cv-text-muted)] hover:text-[var(--cv-text)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--cv-text-subtle)]" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter calculators..."
              className="cv-input w-full rounded-lg pl-8 pr-3 py-1.5 text-xs"
              aria-label="Filter calculators"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredModes.map((mode) => {
            const isFav = favorites.includes(mode.id);
            return (
              <div
                key={mode.id}
                className="cv-surface rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-[var(--cv-border-strong)] transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveMode(mode.id)}
                    className="flex items-start gap-3 text-left flex-1 min-w-0"
                  >
                    <span className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-[var(--cv-surface-muted)] text-[var(--cv-accent)]">
                      <ModeIcon id={mode.id} className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--cv-text)] truncate">{mode.label}</div>
                      <div className="text-xs text-[var(--cv-text-subtle)] mt-0.5 line-clamp-2">
                        {mode.description}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(mode.id)}
                    aria-label={isFav ? `Remove ${mode.label} from favorites` : `Add ${mode.label} to favorites`}
                    className={`p-1 rounded-md shrink-0 transition-colors ${
                      isFav ? 'text-amber-500' : 'text-[var(--cv-text-subtle)] hover:text-[var(--cv-text)]'
                    }`}
                  >
                    <Star className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--cv-border)] text-xs text-[var(--cv-text-subtle)]">
                  <span>
                    {mode.category}
                    {mode.shortcut ? ` · ${mode.shortcut}` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveMode(mode.id)}
                    className="inline-flex items-center gap-1 font-medium text-[var(--cv-accent)] hover:underline whitespace-nowrap"
                  >
                    Open <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Workspace Snapshot */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="cv-surface rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--cv-text)]">Recent Calculations</h2>
            <span className="text-xs text-[var(--cv-text-subtle)]">{history.length} total</span>
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-[var(--cv-text-subtle)] py-4">
              Your completed calculations will appear here automatically.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--cv-border)]">
              {history.slice(0, 5).map((item) => (
                <li key={item.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-mono text-[var(--cv-text-muted)] truncate">{item.expression}</div>
                    <div className="text-[var(--cv-text-subtle)]">{item.modeLabel}</div>
                  </div>
                  <span className="font-mono font-semibold text-[var(--cv-text)] tabular-nums shrink-0">
                    {item.result}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="cv-surface rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--cv-text)]">Bookmarked Formulas</h2>
            <button
              type="button"
              onClick={() => setActiveMode('formulas')}
              className="text-xs text-[var(--cv-accent)] hover:underline"
            >
              Browse library
            </button>
          </div>
          {bookmarkedFormulas.length === 0 ? (
            <p className="text-xs text-[var(--cv-text-subtle)] py-4">
              Bookmark formulas in the Formula Library for quick reference.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--cv-border)]">
              {bookmarkedFormulas.slice(0, 4).map((f) => (
                <li key={f.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveMode(f.mode)}
                    className="text-left min-w-0 flex-1"
                  >
                    <div className="font-medium text-[var(--cv-text)] truncate">{f.name}</div>
                    <div className="text-[var(--cv-text-subtle)]">{f.category}</div>
                  </button>
                  <Bookmark className="w-3.5 h-3.5 text-[var(--cv-accent)] shrink-0" fill="currentColor" />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="cv-surface rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--cv-text)]">Saved Notebooks</h2>
            <button
              type="button"
              onClick={() => setActiveMode('notebooks')}
              className="text-xs text-[var(--cv-accent)] hover:underline"
            >
              Open notebooks
            </button>
          </div>
          {notebooks.length === 0 ? (
            <p className="text-xs text-[var(--cv-text-subtle)] py-4">
              Create study notebooks to organize calculations and formulas.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--cv-border)]">
              {notebooks.slice(0, 4).map((nb) => (
                <li key={nb.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveMode('notebooks')}
                    className="text-left min-w-0 flex-1"
                  >
                    <div className="font-medium text-[var(--cv-text)] truncate">{nb.title}</div>
                    <div className="text-[var(--cv-text-subtle)]">
                      {nb.section} · {nb.blocks.length} blocks
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
};
