import React, { useEffect, useMemo, useState } from 'react';
import { Copy, Delete, Redo2, Undo2, BookmarkPlus, ListOrdered, Trash2 } from 'lucide-react';
import { useCalc } from '../../context/CalcContext';
import { evaluateExpression, formatNumber } from '../../core/mathEngine';
import type { CalcStep } from '../../types';
import { copyToClipboard } from '../../utils/export';
import { StepViewer } from '../StepViewer';

export const StandardCalculator: React.FC = () => {
  const {
    settings,
    addHistory,
    memory,
    memoryAdd,
    memorySub,
    memoryStore,
    memoryClear,
    memoryDelete,
    memoryTotal,
    lastAns,
    setLastAns,
    notify,
    playClick,
    addToNotebook,
    transferPayload,
    consumeTransfer,
  } = useCalc();

  const [expr, setExpr] = useState('0');
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [steps, setSteps] = useState<CalcStep[]>([]);
  const [showSteps, setShowSteps] = useState(false);
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [justEvaluated, setJustEvaluated] = useState(false);

  useEffect(() => {
    if (transferPayload !== null) {
      setExpr(transferPayload);
      setJustEvaluated(false);
      consumeTransfer();
    }
  }, [transferPayload, consumeTransfer]);

  const preview = useMemo(() => {
    if (!expr.trim() || justEvaluated) return null;
    const res = evaluateExpression(expr, {
      angleMode: settings.angleMode,
      precision: settings.precision,
      ans: lastAns,
    });
    return res.ok ? formatNumber(res.value!, settings.precision, settings.numberFormat) : null;
  }, [expr, justEvaluated, settings.angleMode, settings.precision, settings.numberFormat, lastAns]);

  const pushExpr = (next: string) => {
    setUndoStack((prev) => [...prev.slice(-30), expr]);
    setRedoStack([]);
    setExpr(next);
    setError('');
  };

  const append = (val: string) => {
    playClick();
    if (justEvaluated && /^[\d.(]/.test(val)) {
      pushExpr(val);
      setJustEvaluated(false);
      setResult('');
      return;
    }
    setJustEvaluated(false);
    if (expr === '0' && /^[\d]$/.test(val)) {
      pushExpr(val);
    } else if (expr === '0' && val === '.') {
      pushExpr('0.');
    } else {
      pushExpr(expr + val);
    }
  };

  const handleClearAll = () => {
    playClick();
    pushExpr('0');
    setResult('');
    setError('');
    setSteps([]);
    setJustEvaluated(false);
  };

  const handleClearEntry = () => {
    playClick();
    const next = expr.replace(/[0-9.]+$/, '') || '0';
    pushExpr(next);
  };

  const handleBackspace = () => {
    playClick();
    if (expr.length <= 1) pushExpr('0');
    else pushExpr(expr.slice(0, -1));
    setJustEvaluated(false);
  };

  const wrapLast = (fn: string) => {
    playClick();
    const base = justEvaluated && result ? result : expr;
    pushExpr(`${fn}(${base})`);
    setJustEvaluated(false);
  };

  const handleNegate = () => {
    playClick();
    const base = expr.trim();
    if (base.startsWith('-(') && base.endsWith(')')) pushExpr(base.slice(2, -1));
    else if (base.startsWith('-')) pushExpr(base.slice(1));
    else pushExpr(`-(${base})`);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r, expr]);
    setExpr(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((s) => [...s, expr]);
    setExpr(next);
  };

  const evaluate = () => {
    playClick();
    const res = evaluateExpression(expr, {
      angleMode: settings.angleMode,
      precision: settings.precision,
      ans: lastAns,
      captureSteps: true,
    });
    if (!res.ok || res.value === undefined) {
      setError(res.error ?? 'Invalid expression');
      return;
    }
    const formatted = formatNumber(res.value, settings.precision, settings.numberFormat);
    setResult(formatted);
    setError('');
    setSteps(res.steps ?? []);
    setLastAns(res.value);
    addHistory('standard', expr, formatted);
    setJustEvaluated(true);
  };

  const currentNumeric = () => {
    const r = evaluateExpression(justEvaluated && result ? result : expr, { ans: lastAns });
    return r.ok && r.value !== undefined ? r.value : NaN;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
          e.preventDefault();
          handleUndo();
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && e.shiftKey) {
          e.preventDefault();
          handleRedo();
        }
        return;
      }
      if (/^[0-9+\-*/().%]$/.test(e.key)) {
        e.preventDefault();
        append(e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        evaluate();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClearAll();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const displaySizeClass =
    settings.displaySize === 'xl'
      ? 'text-5xl'
      : settings.displaySize === 'md'
      ? 'text-3xl'
      : 'text-4xl';

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        {/* Display */}
        <div className="cv-surface rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--cv-text-subtle)]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                className="p-1.5 rounded-md hover:bg-[var(--cv-surface-muted)] disabled:opacity-30"
                title="Undo (Ctrl+Z)"
                aria-label="Undo"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                className="p-1.5 rounded-md hover:bg-[var(--cv-surface-muted)] disabled:opacity-30"
                title="Redo (Ctrl+Shift+Z)"
                aria-label="Redo"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
              <span>ANS = {formatNumber(lastAns, 6)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={async () => {
                  const ok = await copyToClipboard(result || expr);
                  notify(ok ? 'Copied result' : 'Copy failed', ok ? 'success' : 'error');
                }}
                className="p-1.5 rounded-md hover:bg-[var(--cv-surface-muted)]"
                title="Copy result"
                aria-label="Copy result"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowSteps((s) => !s)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${
                  showSteps ? 'bg-[var(--cv-accent-soft)] text-[var(--cv-accent)]' : 'hover:bg-[var(--cv-surface-muted)]'
                }`}
              >
                <ListOrdered className="w-3.5 h-3.5" /> Steps
              </button>
              {result && (
                <button
                  type="button"
                  onClick={() => addToNotebook('Standard Calculation', expr, result)}
                  className="p-1.5 rounded-md hover:bg-[var(--cv-surface-muted)]"
                  title="Save to notebook"
                  aria-label="Save to notebook"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <input
            type="text"
            value={expr}
            onChange={(e) => {
              setExpr(e.target.value);
              setJustEvaluated(false);
              setError('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                evaluate();
              }
            }}
            className="w-full bg-transparent text-right font-mono text-sm text-[var(--cv-text-muted)] outline-none"
            aria-label="Mathematical expression"
          />

          <div
            className={`text-right font-mono font-semibold tabular-nums tracking-tight min-h-[3.2rem] overflow-x-auto whitespace-nowrap ${displaySizeClass} ${
              error ? 'text-red-500 text-lg' : 'text-[var(--cv-text)]'
            }`}
            aria-live="polite"
          >
            {error ? error : result || preview || expr || '0'}
          </div>
        </div>

        {/* Memory Row */}
        <div className="grid grid-cols-6 gap-1.5">
          {[
            { label: 'MC', onClick: memoryClear, disabled: memory.length === 0 },
            { label: 'MR', onClick: () => append(formatNumber(memoryTotal, settings.precision)), disabled: memory.length === 0 },
            { label: 'M+', onClick: () => memoryAdd(currentNumeric()) },
            { label: 'M−', onClick: () => memorySub(currentNumeric()) },
            { label: 'MS', onClick: () => memoryStore(currentNumeric(), expr) },
            { label: 'ANS', onClick: () => append('ANS') },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={btn.onClick}
              disabled={btn.disabled}
              className="cv-key rounded-lg py-2 text-xs font-semibold font-mono"
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
          <button type="button" onClick={handleClearAll} className="cv-key-op cv-calc-btn rounded-xl font-semibold">AC</button>
          <button type="button" onClick={handleClearEntry} className="cv-key-op cv-calc-btn rounded-xl font-semibold">CE</button>
          <button type="button" onClick={handleBackspace} className="cv-key-op cv-calc-btn rounded-xl flex items-center justify-center" aria-label="Backspace">
            <Delete className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => append('%')} className="cv-key-op cv-calc-btn rounded-xl font-semibold">%</button>
          <button type="button" onClick={() => append('mod')} className="cv-key-op cv-calc-btn rounded-xl font-semibold text-sm hidden sm:flex items-center justify-center">mod</button>

          <button type="button" onClick={() => append('(')} className="cv-key cv-calc-btn rounded-xl font-mono">(</button>
          <button type="button" onClick={() => append(')')} className="cv-key cv-calc-btn rounded-xl font-mono">)</button>
          <button type="button" onClick={() => wrapLast('abs')} className="cv-key cv-calc-btn rounded-xl font-mono">|x|</button>
          <button type="button" onClick={() => append('/')} className="cv-key-op cv-calc-btn rounded-xl text-xl font-semibold">÷</button>
          <button type="button" onClick={() => wrapLast('1/')} className="cv-key cv-calc-btn rounded-xl font-mono hidden sm:flex items-center justify-center">1/x</button>

          <button type="button" onClick={() => append('7')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">7</button>
          <button type="button" onClick={() => append('8')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">8</button>
          <button type="button" onClick={() => append('9')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">9</button>
          <button type="button" onClick={() => append('*')} className="cv-key-op cv-calc-btn rounded-xl text-xl font-semibold">×</button>
          <button type="button" onClick={() => append('^2')} className="cv-key cv-calc-btn rounded-xl font-mono hidden sm:flex items-center justify-center">x²</button>

          <button type="button" onClick={() => append('4')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">4</button>
          <button type="button" onClick={() => append('5')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">5</button>
          <button type="button" onClick={() => append('6')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">6</button>
          <button type="button" onClick={() => append('-')} className="cv-key-op cv-calc-btn rounded-xl text-xl font-semibold">−</button>
          <button type="button" onClick={() => wrapLast('sqrt')} className="cv-key cv-calc-btn rounded-xl font-mono hidden sm:flex items-center justify-center">√x</button>

          <button type="button" onClick={() => append('1')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">1</button>
          <button type="button" onClick={() => append('2')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">2</button>
          <button type="button" onClick={() => append('3')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">3</button>
          <button type="button" onClick={() => append('+')} className="cv-key-op cv-calc-btn rounded-xl text-xl font-semibold">+</button>
          <button type="button" onClick={() => append('^3')} className="cv-key cv-calc-btn rounded-xl font-mono hidden sm:flex items-center justify-center">x³</button>

          <button type="button" onClick={handleNegate} className="cv-key cv-calc-btn rounded-xl font-mono">±</button>
          <button type="button" onClick={() => append('0')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">0</button>
          <button type="button" onClick={() => append('.')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">.</button>
          <button type="button" onClick={evaluate} className="cv-key-primary cv-calc-btn rounded-xl text-xl font-semibold">=</button>
          <button type="button" onClick={() => wrapLast('cbrt')} className="cv-key cv-calc-btn rounded-xl font-mono hidden sm:flex items-center justify-center">∛x</button>
        </div>

        {showSteps && <StepViewer steps={steps} onClose={() => setShowSteps(false)} />}
      </div>

      {/* Memory Manager Sidebar */}
      <aside className="cv-surface rounded-2xl p-4 space-y-3 h-fit">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--cv-border)]">
          <h2 className="text-sm font-semibold text-[var(--cv-text)]">Memory Slots</h2>
          {memory.length > 0 && (
            <button type="button" onClick={memoryClear} className="text-xs text-red-500 hover:underline">
              Clear all
            </button>
          )}
        </div>
        {memory.length === 0 ? (
          <p className="text-xs text-[var(--cv-text-subtle)] py-6 text-center">
            Use MS, M+, or M− to store values here.
          </p>
        ) : (
          <ul className="space-y-2 max-h-80 overflow-y-auto">
            {memory.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--cv-surface-muted)]"
              >
                <button
                  type="button"
                  onClick={() => append(formatNumber(m.value, settings.precision))}
                  className="text-left min-w-0 flex-1"
                >
                  <div className="font-mono text-sm font-semibold text-[var(--cv-text)] tabular-nums truncate">
                    {formatNumber(m.value, settings.precision)}
                  </div>
                  {m.label && <div className="text-[11px] text-[var(--cv-text-subtle)] truncate">{m.label}</div>}
                </button>
                <button
                  type="button"
                  onClick={() => memoryDelete(m.id)}
                  className="p-1 text-[var(--cv-text-subtle)] hover:text-red-500"
                  aria-label="Delete memory slot"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
};
