import React, { useMemo, useState } from 'react';
import { Copy, Delete, ListOrdered, Search, Plus, Trash2, BookmarkPlus } from 'lucide-react';
import { useCalc } from '../../context/CalcContext';
import { evaluateExpression, formatNumber, toExactFraction } from '../../core/mathEngine';
import { CONSTANTS_LIBRARY } from '../../data/constants';
import type { AngleMode, CalcStep } from '../../types';
import { copyToClipboard } from '../../utils/export';
import { StepViewer } from '../StepViewer';

export const ScientificCalculator: React.FC = () => {
  const {
    settings,
    updateSettings,
    addHistory,
    lastAns,
    setLastAns,
    customFunctions,
    saveCustomFunction,
    deleteCustomFunction,
    notify,
    playClick,
    addToNotebook,
  } = useCalc();

  const [expr, setExpr] = useState('sin(90) + log10(1000)');
  const [result, setResult] = useState<string>('');
  const [rawNum, setRawNum] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [shift, setShift] = useState(false);
  const [hyp, setHyp] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [steps, setSteps] = useState<CalcStep[]>([]);
  const [constQuery, setConstQuery] = useState('');
  const [sideTab, setSideTab] = useState<'constants' | 'functions'>('constants');
  const [newFnName, setNewFnName] = useState('g');
  const [newFnParam, setNewFnParam] = useState('x');
  const [newFnBody, setNewFnBody] = useState('2*x^2 - 1');

  const angleMode = settings.angleMode;

  const insert = (text: string) => {
    playClick();
    setExpr((prev) => prev + text);
    setError('');
  };

  const evaluate = () => {
    playClick();
    const res = evaluateExpression(expr, {
      angleMode,
      precision: settings.precision,
      customFunctions,
      ans: lastAns,
      captureSteps: true,
    });
    if (!res.ok || res.value === undefined) {
      setError(res.error ?? 'Evaluation error');
      setResult('');
      setRawNum(null);
      return;
    }
    const formatted = formatNumber(res.value, settings.precision, settings.numberFormat);
    setRawNum(res.value);
    setResult(formatted);
    setError('');
    setSteps(res.steps ?? []);
    setLastAns(res.value);
    addHistory('scientific', expr, formatted);
  };

  const exactFrac = useMemo(() => {
    if (rawNum === null) return null;
    const f = toExactFraction(rawNum);
    return f && f.den > 1 ? `${f.num}/${f.den}` : null;
  }, [rawNum]);

  const filteredConstants = useMemo(() => {
    const q = constQuery.trim().toLowerCase();
    return CONSTANTS_LIBRARY.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)
    );
  }, [constQuery]);

  const trigPrefix = shift ? 'a' : '';
  const trigSuffix = hyp ? 'h' : '';
  const trigFn = (base: string) => `${trigPrefix}${base}${trigSuffix}(`;

  const cycleAngle = () => {
    const order: AngleMode[] = ['DEG', 'RAD', 'GRAD'];
    const next = order[(order.indexOf(angleMode) + 1) % order.length];
    updateSettings({ angleMode: next });
  };

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div className="xl:col-span-2 space-y-4">
        {/* Display */}
        <div className="cv-surface rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={cycleAngle}
                className="px-2.5 py-1 rounded-md font-mono font-semibold bg-[var(--cv-accent-soft)] text-[var(--cv-accent)]"
                title="Switch angle unit"
              >
                {angleMode}
              </button>
              <button
                type="button"
                onClick={() => updateSettings({
                  numberFormat: settings.numberFormat === 'standard' ? 'scientific' : settings.numberFormat === 'scientific' ? 'engineering' : 'standard',
                })}
                className="px-2.5 py-1 rounded-md font-medium bg-[var(--cv-surface-muted)] text-[var(--cv-text-muted)]"
              >
                {settings.numberFormat === 'standard' ? 'NORM' : settings.numberFormat === 'scientific' ? 'SCI' : 'ENG'}
              </button>
              <span className="text-[var(--cv-text-subtle)] font-mono">PREC: {settings.precision}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowSteps((s) => !s)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium ${
                  showSteps ? 'bg-[var(--cv-accent-soft)] text-[var(--cv-accent)]' : 'bg-[var(--cv-surface-muted)] text-[var(--cv-text-muted)]'
                }`}
              >
                <ListOrdered className="w-3.5 h-3.5" /> Steps
              </button>
              {result && (
                <>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await copyToClipboard(result);
                      notify(ok ? 'Copied result' : 'Copy failed', ok ? 'success' : 'error');
                    }}
                    className="p-1.5 rounded-md bg-[var(--cv-surface-muted)] text-[var(--cv-text-muted)]"
                    aria-label="Copy result"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => addToNotebook('Scientific Calculation', expr, result)}
                    className="p-1.5 rounded-md bg-[var(--cv-surface-muted)] text-[var(--cv-text-muted)]"
                    aria-label="Save to notebook"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>

          <input
            type="text"
            value={expr}
            onChange={(e) => {
              setExpr(e.target.value);
              setError('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') evaluate();
            }}
            placeholder="Enter scientific expression, e.g. sin(30), nCr(10,3), logb(8,2)"
            className="w-full bg-transparent font-mono text-base text-[var(--cv-text)] outline-none border-b border-[var(--cv-border)] pb-2"
            aria-label="Scientific expression input"
          />

          <div className="flex items-end justify-between gap-4 min-h-[3rem]">
            <div className="text-xs font-mono text-[var(--cv-text-subtle)]">
              {exactFrac ? `Exact fraction: ${exactFrac}` : ''}
            </div>
            <div
              className={`font-mono font-semibold tabular-nums text-right ${
                error ? 'text-sm text-red-500' : 'text-3xl md:text-4xl text-[var(--cv-text)]'
              }`}
              aria-live="polite"
            >
              {error ? error : result || '—'}
            </div>
          </div>
        </div>

        {/* Scientific Keypad */}
        <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5">
          <button
            type="button"
            onClick={() => setShift((s) => !s)}
            className={`cv-calc-btn rounded-xl text-xs font-semibold border ${
              shift ? 'bg-[var(--cv-accent)] text-[var(--cv-accent-text)] border-transparent' : 'cv-key'
            }`}
          >
            2nd / SHIFT
          </button>
          <button
            type="button"
            onClick={() => setHyp((h) => !h)}
            className={`cv-calc-btn rounded-xl text-xs font-semibold border ${
              hyp ? 'bg-[var(--cv-accent)] text-[var(--cv-accent-text)] border-transparent' : 'cv-key'
            }`}
          >
            HYP
          </button>
          <button type="button" onClick={() => insert(trigFn('sin'))} className="cv-key cv-calc-btn rounded-xl text-xs font-mono">{shift ? 'a' : ''}sin{hyp ? 'h' : ''}</button>
          <button type="button" onClick={() => insert(trigFn('cos'))} className="cv-key cv-calc-btn rounded-xl text-xs font-mono">{shift ? 'a' : ''}cos{hyp ? 'h' : ''}</button>
          <button type="button" onClick={() => insert(trigFn('tan'))} className="cv-key cv-calc-btn rounded-xl text-xs font-mono">{shift ? 'a' : ''}tan{hyp ? 'h' : ''}</button>
          <button type="button" onClick={() => insert(trigFn('cot'))} className="cv-key cv-calc-btn rounded-xl text-xs font-mono hidden sm:flex items-center justify-center">{shift ? 'a' : ''}cot{hyp ? 'h' : ''}</button>

          <button type="button" onClick={() => insert(trigFn('sec'))} className="cv-key cv-calc-btn rounded-xl text-xs font-mono">{shift ? 'a' : ''}sec{hyp ? 'h' : ''}</button>
          <button type="button" onClick={() => insert(trigFn('csc'))} className="cv-key cv-calc-btn rounded-xl text-xs font-mono">{shift ? 'a' : ''}csc{hyp ? 'h' : ''}</button>
          <button type="button" onClick={() => insert(shift ? '10^(' : 'log10(')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono">{shift ? '10ˣ' : 'log₁₀'}</button>
          <button type="button" onClick={() => insert(shift ? 'exp(' : 'ln(')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono">{shift ? 'eˣ' : 'ln'}</button>
          <button type="button" onClick={() => insert(shift ? '2^(' : 'log2(')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono">{shift ? '2ˣ' : 'log₂'}</button>
          <button type="button" onClick={() => insert('logb(')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono hidden sm:flex items-center justify-center">log_b</button>

          <button type="button" onClick={() => insert(shift ? 'cbrt(' : 'sqrt(')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono">{shift ? '∛x' : '√x'}</button>
          <button type="button" onClick={() => insert('nthroot(')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono">ⁿ√x</button>
          <button type="button" onClick={() => insert('^2')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono">x²</button>
          <button type="button" onClick={() => insert('^')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono">xʸ</button>
          <button type="button" onClick={() => insert('!')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono">n!</button>
          <button type="button" onClick={() => insert(shift ? 'nPr(' : 'nCr(')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono hidden sm:flex items-center justify-center">{shift ? 'nPr' : 'nCr'}</button>

          <button type="button" onClick={() => insert('pi')} className="cv-key cv-calc-btn rounded-xl text-sm font-mono">π</button>
          <button type="button" onClick={() => insert('e')} className="cv-key cv-calc-btn rounded-xl text-sm font-mono">e</button>
          <button type="button" onClick={() => insert('(')} className="cv-key cv-calc-btn rounded-xl text-sm font-mono">(</button>
          <button type="button" onClick={() => insert(')')} className="cv-key cv-calc-btn rounded-xl text-sm font-mono">)</button>
          <button type="button" onClick={() => insert(',')} className="cv-key cv-calc-btn rounded-xl text-sm font-mono">,</button>
          <button type="button" onClick={() => insert('abs(')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono hidden sm:flex items-center justify-center">|x|</button>

          <button type="button" onClick={() => insert('7')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">7</button>
          <button type="button" onClick={() => insert('8')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">8</button>
          <button type="button" onClick={() => insert('9')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">9</button>
          <button type="button" onClick={() => insert('/')} className="cv-key-op cv-calc-btn rounded-xl text-lg font-semibold">÷</button>
          <button type="button" onClick={() => setExpr((e) => e.slice(0, -1))} className="cv-key-op cv-calc-btn rounded-xl flex items-center justify-center" aria-label="Backspace"><Delete className="w-4 h-4" /></button>
          <button type="button" onClick={() => { setExpr(''); setResult(''); setRawNum(null); setError(''); }} className="cv-key-op cv-calc-btn rounded-xl text-xs font-semibold hidden sm:flex items-center justify-center">AC</button>

          <button type="button" onClick={() => insert('4')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">4</button>
          <button type="button" onClick={() => insert('5')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">5</button>
          <button type="button" onClick={() => insert('6')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">6</button>
          <button type="button" onClick={() => insert('*')} className="cv-key-op cv-calc-btn rounded-xl text-lg font-semibold">×</button>
          <button type="button" onClick={() => insert('gcd(')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono">gcd</button>
          <button type="button" onClick={() => insert('lcm(')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono hidden sm:flex items-center justify-center">lcm</button>

          <button type="button" onClick={() => insert('1')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">1</button>
          <button type="button" onClick={() => insert('2')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">2</button>
          <button type="button" onClick={() => insert('3')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">3</button>
          <button type="button" onClick={() => insert('-')} className="cv-key-op cv-calc-btn rounded-xl text-lg font-semibold">−</button>
          <button type="button" onClick={() => insert('floor(')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono">floor</button>
          <button type="button" onClick={() => insert('ceil(')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono hidden sm:flex items-center justify-center">ceil</button>

          <button type="button" onClick={() => insert('0')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">0</button>
          <button type="button" onClick={() => insert('.')} className="cv-key cv-calc-btn rounded-xl font-mono font-semibold">.</button>
          <button type="button" onClick={() => insert('ANS')} className="cv-key cv-calc-btn rounded-xl text-xs font-mono font-semibold">ANS</button>
          <button type="button" onClick={() => insert('+')} className="cv-key-op cv-calc-btn rounded-xl text-lg font-semibold">+</button>
          <button type="button" onClick={evaluate} className="cv-key-primary cv-calc-btn rounded-xl text-lg font-semibold col-span-1 sm:col-span-2">=</button>
        </div>

        {/* Utility row for extra requested functions */}
        <div className="flex flex-wrap gap-1.5">
          {['round(', 'sign(', 'rand()', 'mod', 'nPr(', 'nCr(', '1/('].map((tok) => (
            <button
              key={tok}
              type="button"
              onClick={() => insert(tok)}
              className="cv-key px-2.5 py-1 rounded-lg text-xs font-mono"
            >
              {tok.replace('(', '')}
            </button>
          ))}
        </div>

        {showSteps && <StepViewer steps={steps} onClose={() => setShowSteps(false)} />}
      </div>

      {/* Right panel: Constants & Custom Functions */}
      <aside className="cv-surface rounded-2xl p-4 space-y-4 h-fit">
        <div className="flex gap-1 p-1 rounded-lg bg-[var(--cv-surface-muted)]">
          <button
            type="button"
            onClick={() => setSideTab('constants')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md ${
              sideTab === 'constants' ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-xs' : 'text-[var(--cv-text-muted)]'
            }`}
          >
            Constants
          </button>
          <button
            type="button"
            onClick={() => setSideTab('functions')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md ${
              sideTab === 'functions' ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-xs' : 'text-[var(--cv-text-muted)]'
            }`}
          >
            My Functions
          </button>
        </div>

        {sideTab === 'constants' ? (
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--cv-text-subtle)]" />
              <input
                type="text"
                value={constQuery}
                onChange={(e) => setConstQuery(e.target.value)}
                placeholder="Search constants..."
                className="cv-input w-full rounded-lg pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-[var(--cv-border)]">
              {filteredConstants.map((c) => (
                <button
                  key={c.insertKey}
                  type="button"
                  onClick={() => insert(c.insertKey)}
                  className="w-full py-2.5 text-left hover:bg-[var(--cv-surface-muted)] px-2 rounded-lg transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--cv-text)]">
                      {c.symbol} · {c.name}
                    </span>
                    <span className="text-[11px] font-mono text-[var(--cv-accent)]">{c.insertKey}</span>
                  </div>
                  <div className="text-[11px] font-mono text-[var(--cv-text-subtle)] mt-0.5 tabular-nums">
                    {c.value.toPrecision(6)} {c.unit !== 'dimensionless' ? c.unit : ''}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={newFnName}
                  onChange={(e) => setNewFnName(e.target.value.replace(/[^a-zA-Z]/g, ''))}
                  placeholder="Name (g)"
                  className="cv-input rounded-lg px-2.5 py-1.5 text-xs font-mono"
                />
                <input
                  value={newFnParam}
                  onChange={(e) => setNewFnParam(e.target.value.replace(/[^a-zA-Z]/g, ''))}
                  placeholder="Var (x)"
                  className="cv-input rounded-lg px-2.5 py-1.5 text-xs font-mono"
                />
              </div>
              <input
                value={newFnBody}
                onChange={(e) => setNewFnBody(e.target.value)}
                placeholder="Body, e.g. x^2 + 3*x + 5"
                className="cv-input w-full rounded-lg px-2.5 py-1.5 text-xs font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newFnName || !newFnParam || !newFnBody) return;
                  saveCustomFunction({ id: `fn-${Date.now()}`, name: newFnName, param: newFnParam, body: newFnBody });
                }}
                className="cv-key-primary w-full py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Save Function
              </button>
            </div>
            <ul className="divide-y divide-[var(--cv-border)]">
              {customFunctions.map((fn) => (
                <li key={fn.id} className="py-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => insert(`${fn.name}(`)}
                    className="text-left min-w-0 flex-1"
                  >
                    <div className="text-xs font-mono font-semibold text-[var(--cv-text)]">
                      {fn.name}({fn.param}) = {fn.body}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCustomFunction(fn.id)}
                    className="p-1 text-[var(--cv-text-subtle)] hover:text-red-500"
                    aria-label={`Delete ${fn.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
};
