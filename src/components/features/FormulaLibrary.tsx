import React, { useMemo, useState } from 'react';
import { Bookmark, Search, ArrowRight } from 'lucide-react';
import { FORMULA_LIBRARY } from '../../data/formulas';
import { useCalc } from '../../context/CalcContext';
import { MathText } from '../MathText';

export const FormulaLibrary: React.FC = () => {
  const { formulaBookmarks, toggleFormulaBookmark, setActiveMode } = useCalc();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(
    () => ['All', 'Bookmarked', ...Array.from(new Set(FORMULA_LIBRARY.map((f) => f.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULA_LIBRARY.filter((f) => {
      const catOk =
        category === 'All' ||
        (category === 'Bookmarked' && formulaBookmarks.includes(f.id)) ||
        f.category === category;
      const textOk =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [query, category, formulaBookmarks]);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--cv-text-subtle)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search formulas, topics, or variables..."
            className="cv-input w-full rounded-xl pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="cv-input rounded-xl px-3 py-2 text-xs font-medium"
        >
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((f) => {
          const saved = formulaBookmarks.includes(f.id);
          return (
            <div key={f.id} className="cv-surface rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[var(--cv-text-subtle)]">{f.category}</div>
                    <h3 className="text-base font-semibold text-[var(--cv-text)]">{f.name}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFormulaBookmark(f.id)}
                    className={`p-1.5 rounded-lg ${saved ? 'text-[var(--cv-accent)]' : 'text-[var(--cv-text-subtle)] hover:text-[var(--cv-text)]'}`}
                    aria-label="Bookmark formula"
                  >
                    <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)] overflow-x-auto text-center">
                  <MathText latex={f.latex} display />
                </div>
                <p className="text-xs text-[var(--cv-text-muted)]">{f.description}</p>
                <div className="text-[11px] text-[var(--cv-text-subtle)] space-y-0.5">
                  <div><strong>Variables:</strong> {f.variables}</div>
                  <div><strong>Example:</strong> {f.example}</div>
                </div>
              </div>
              <div className="pt-2 border-t border-[var(--cv-border)] flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveMode(f.mode)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--cv-accent)] hover:underline"
                >
                  Open Calculator <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
