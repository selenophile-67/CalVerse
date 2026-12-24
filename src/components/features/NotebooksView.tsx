import React, { useState } from 'react';
import { Plus, Trash2, Copy, Download, Printer } from 'lucide-react';
import { useCalc } from '../../context/CalcContext';
import { evaluateExpression } from '../../core/mathEngine';
import type { Notebook, NotebookBlock } from '../../types';
import { downloadJSON } from '../../utils/export';
import { MathText } from '../MathText';

export const NotebooksView: React.FC = () => {
  const { notebooks, updateNotebooks, settings, notify } = useCalc();
  const [selectedId, setSelectedId] = useState<string>(notebooks[0]?.id ?? '');
  const [blockType, setBlockType] = useState<NotebookBlock['type']>('expression');
  const [blockTitle, setBlockTitle] = useState('');
  const [blockContent, setBlockContent] = useState('');

  const active = notebooks.find((n) => n.id === selectedId) ?? notebooks[0];

  const createNotebook = () => {
    const nb: Notebook = {
      id: `nb-${Date.now()}`,
      title: `Untitled Notebook ${notebooks.length + 1}`,
      section: 'General',
      blocks: [],
      updatedAt: Date.now(),
    };
    updateNotebooks([nb, ...notebooks]);
    setSelectedId(nb.id);
    notify('Created notebook', 'success');
  };

  const duplicateActive = () => {
    if (!active) return;
    const copy: Notebook = {
      ...active,
      id: `nb-${Date.now()}`,
      title: `${active.title} (Copy)`,
      updatedAt: Date.now(),
    };
    updateNotebooks([copy, ...notebooks]);
    setSelectedId(copy.id);
  };

  const deleteActive = () => {
    if (!active) return;
    const next = notebooks.filter((n) => n.id !== active.id);
    updateNotebooks(next);
    setSelectedId(next[0]?.id ?? '');
  };

  const addBlock = () => {
    if (!active || !blockContent.trim()) return;
    const block: NotebookBlock = {
      id: `b-${Date.now()}`,
      type: blockType,
      title: blockTitle.trim() || undefined,
      content: blockContent.trim(),
    };
    if (blockType === 'expression') {
      const res = evaluateExpression(blockContent, { angleMode: settings.angleMode, precision: settings.precision });
      block.result = res.ok ? res.formatted : res.error;
    } else if (blockType === 'formula') {
      block.latex = blockContent.trim();
    }
    const updated = { ...active, updatedAt: Date.now(), blocks: [...active.blocks, block] };
    updateNotebooks(notebooks.map((n) => (n.id === active.id ? updated : n)));
    setBlockTitle('');
    setBlockContent('');
  };

  const removeBlock = (blockId: string) => {
    if (!active) return;
    const updated = { ...active, updatedAt: Date.now(), blocks: active.blocks.filter((b) => b.id !== blockId) };
    updateNotebooks(notebooks.map((n) => (n.id === active.id ? updated : n)));
  };

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-5">
      <aside className="cv-surface rounded-2xl p-4 space-y-3 h-fit">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Notebooks</h3>
          <button type="button" onClick={createNotebook} className="cv-key-primary p-1.5 rounded-lg" title="New notebook" aria-label="New notebook">
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="space-y-1.5">
          {notebooks.map((nb) => (
            <button
              key={nb.id}
              type="button"
              onClick={() => setSelectedId(nb.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${
                active?.id === nb.id
                  ? 'bg-[var(--cv-accent-soft)] text-[var(--cv-accent)] font-semibold'
                  : 'hover:bg-[var(--cv-surface-muted)] text-[var(--cv-text)]'
              }`}
            >
              <div className="truncate">{nb.title}</div>
              <div className="text-[11px] opacity-75">{nb.blocks.length} items</div>
            </button>
          ))}
        </div>
      </aside>

      <div className="lg:col-span-3 space-y-4">
        {!active ? (
          <div className="cv-surface rounded-2xl p-8 text-center text-sm text-[var(--cv-text-subtle)]">
            Create your first mathematical notebook to organize expressions, formulas, and notes.
          </div>
        ) : (
          <>
            <div className="cv-surface rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
              <input
                value={active.title}
                onChange={(e) => updateNotebooks(notebooks.map((n) => (n.id === active.id ? { ...n, title: e.target.value } : n)))}
                className="font-display text-xl font-bold bg-transparent outline-none text-[var(--cv-text)] flex-1 min-w-[200px]"
                aria-label="Notebook title"
              />
              <div className="flex items-center gap-1.5 no-print">
                <button type="button" onClick={duplicateActive} className="cv-key p-2 rounded-lg" title="Duplicate"><Copy className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => downloadJSON(`${active.title.replace(/\s+/g, '-')}.json`, active)} className="cv-key p-2 rounded-lg" title="Export JSON"><Download className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => window.print()} className="cv-key p-2 rounded-lg" title="Print PDF"><Printer className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={deleteActive} className="cv-key p-2 rounded-lg text-red-500" title="Delete notebook"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>

            <div className="space-y-3">
              {active.blocks.map((b) => (
                <div key={b.id} className="cv-surface rounded-xl p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    {b.title && <div className="text-xs font-semibold text-[var(--cv-text-muted)]">{b.title}</div>}
                    {b.type === 'formula' && b.latex ? (
                      <MathText latex={b.latex} />
                    ) : b.type === 'expression' ? (
                      <div className="font-mono text-sm">
                        <span>{b.content}</span>
                        {b.result && <span className="text-[var(--cv-accent)] font-semibold ml-2">= {b.result}</span>}
                      </div>
                    ) : (
                      <p className="text-sm text-[var(--cv-text)] whitespace-pre-wrap">{b.content}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeBlock(b.id)}
                    className="p-1 text-[var(--cv-text-subtle)] hover:text-red-500 no-print"
                    aria-label="Remove block"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="cv-surface rounded-2xl p-4 space-y-3 no-print">
              <div className="flex flex-wrap gap-2 items-center text-xs">
                <select value={blockType} onChange={(e) => setBlockType(e.target.value as NotebookBlock['type'])} className="cv-input rounded-lg px-2.5 py-1.5">
                  <option value="expression">Expression</option>
                  <option value="note">Note</option>
                  <option value="formula">LaTeX Formula</option>
                </select>
                <input
                  value={blockTitle}
                  onChange={(e) => setBlockTitle(e.target.value)}
                  placeholder="Optional title..."
                  className="cv-input flex-1 min-w-[160px] rounded-lg px-2.5 py-1.5"
                />
              </div>
              <textarea
                rows={2}
                value={blockContent}
                onChange={(e) => setBlockContent(e.target.value)}
                placeholder={blockType === 'expression' ? 'e.g. sqrt(144) + 5!' : blockType === 'formula' ? 'e.g. E = mc^2' : 'Write study note...'}
                className="cv-input w-full rounded-xl p-3 text-sm font-mono"
              />
              <button type="button" onClick={addBlock} className="cv-key-primary px-4 py-2 rounded-lg text-xs font-semibold">
                Add to Notebook
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
