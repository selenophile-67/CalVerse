import React, { useMemo, useState } from 'react';
import { compileFunction, factorial, formatNumber } from '../../core/mathEngine';
import { useCalc } from '../../context/CalcContext';

export const CalculusCalculator: React.FC = () => {
  const { addHistory } = useCalc();
  const [expr, setExpr] = useState('x^3 - 3*x');
  const [xVal, setXVal] = useState(2);
  const [lower, setLower] = useState(0);
  const [upper, setUpper] = useState(2);
  const [limitPoint, setLimitPoint] = useState(0);
  const [taylorOrder, setTaylorOrder] = useState(4);
  const [tab, setTab] = useState<'diff' | 'int' | 'limit' | 'taylor'>('diff');

  const fn = useMemo(() => {
    try { return compileFunction(expr, 'x', { angleMode: 'RAD' }); }
    catch { return null; }
  }, [expr]);

  const calc = useMemo(() => {
    if (!fn) return null;
    const h = 1e-5;
    const y0 = fn(xVal);
    const d1 = (fn(xVal + h) - fn(xVal - h)) / (2 * h);
    const d2 = (fn(xVal + h) - 2 * y0 + fn(xVal - h)) / (h * h);
    const tangent = `y = ${formatNumber(d1, 5)}·x + (${formatNumber(y0 - d1 * xVal, 5)})`;
    const normal = Math.abs(d1) > 1e-9
      ? `y = ${formatNumber(-1 / d1, 5)}·x + (${formatNumber(y0 + xVal / d1, 5)})`
      : `x = ${xVal} (vertical line)`;

    // Definite integral: Simpson's & Trapezoidal
    const n = 200;
    const dx = (upper - lower) / n;
    let simpson = fn(lower) + fn(upper);
    let trap = 0.5 * (fn(lower) + fn(upper));
    for (let i = 1; i < n; i++) {
      const v = fn(lower + i * dx);
      if (Number.isFinite(v)) {
        simpson += (i % 2 === 0 ? 2 : 4) * v;
        trap += v;
      }
    }
    simpson = (simpson * dx) / 3;
    trap = trap * dx;

    // Limits
    const limL = fn(limitPoint - 1e-6);
    const limR = fn(limitPoint + 1e-6);
    const limExists = Number.isFinite(limL) && Number.isFinite(limR) && Math.abs(limL - limR) < 1e-2;

    // Taylor / Maclaurin around x = 0 using central finite differences
    const taylorTerms: string[] = [];
    const nthDeriv = (order: number, x0: number) => {
      if (order === 0) return fn(x0);
      const step = order <= 2 ? 1e-4 : order === 3 ? 5e-3 : 2e-2;
      let sum = 0;
      for (let k = 0; k <= order; k++) {
        const coeff = (k % 2 === 0 ? 1 : -1) * (factorial(order) / (factorial(k) * factorial(order - k)));
        sum += coeff * fn(x0 + (order / 2 - k) * step);
      }
      return sum / Math.pow(step, order);
    };
    for (let k = 0; k <= Math.min(taylorOrder, 6); k++) {
      const dk = nthDeriv(k, 0);
      const c = dk / factorial(k);
      if (Number.isFinite(c) && Math.abs(c) > 1e-6) {
        const term = k === 0 ? `${formatNumber(c, 4)}` : k === 1 ? `${formatNumber(c, 4)}x` : `${formatNumber(c, 4)}x^${k}`;
        taylorTerms.push(term);
      }
    }

    return {
      y0, d1, d2, tangent, normal,
      simpson, trap,
      limL, limR, limExists,
      taylorPoly: taylorTerms.length ? taylorTerms.join(' + ').replace(/\+ -/g, '− ') : '0',
    };
  }, [fn, xVal, lower, upper, limitPoint, taylorOrder]);

  // SVG shaded integral visual
  const integralSvg = useMemo(() => {
    if (!fn || upper === lower) return null;
    const lo = Math.min(lower, upper);
    const hi = Math.max(lower, upper);
    const pad = (hi - lo) * 0.2 || 1;
    const x0 = lo - pad, x1 = hi + pad;
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = x0 + (i / 120) * (x1 - x0);
      const y = fn(x);
      if (Number.isFinite(y)) pts.push({ x, y });
    }
    if (pts.length < 2) return null;
    const yVals = [...pts.map((p) => p.y), 0];
    const minY = Math.min(...yVals);
    const maxY = Math.max(...yVals);
    const spanY = maxY - minY || 1;
    const w = 480, h = 180;
    const px = (x: number) => ((x - x0) / (x1 - x0)) * w;
    const py = (y: number) => h - 16 - ((y - minY) / spanY) * (h - 32);

    const line = pts.map((p) => `${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`).join(' ');
    const shadePts = pts.filter((p) => p.x >= lo && p.x <= hi);
    const shadePath = shadePts.length
      ? `M ${px(lo).toFixed(1)},${py(0).toFixed(1)} ` +
        shadePts.map((p) => `L ${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`).join(' ') +
        ` L ${px(hi).toFixed(1)},${py(0).toFixed(1)} Z`
      : '';
    return { w, h, line, shadePath, yZero: py(0) };
  }, [fn, lower, upper]);

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="cv-surface rounded-2xl p-5 space-y-4">
        <label className="block space-y-1 text-xs">
          <span className="text-[var(--cv-text-subtle)]">Function f(x)</span>
          <input
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            placeholder="e.g. x^3 - 3*x, sin(x), exp(-x^2)"
            className="cv-input w-full rounded-xl px-3.5 py-2.5 font-mono text-base"
          />
        </label>

        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[var(--cv-surface-muted)] w-fit">
          {[
            { id: 'diff', label: 'Differentiation' },
            { id: 'int', label: 'Integration' },
            { id: 'limit', label: 'Limits' },
            { id: 'taylor', label: 'Maclaurin Series' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                tab === t.id ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-xs' : 'text-[var(--cv-text-muted)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {!calc ? (
          <p className="text-xs text-red-500">Enter a valid expression in variable x.</p>
        ) : (
          <>
            {tab === 'diff' && (
              <div className="space-y-4">
                <label className="flex items-center gap-2 text-xs">
                  <span>Evaluate at x =</span>
                  <input type="number" step="0.5" value={xVal} onChange={(e) => setXVal(Number(e.target.value))} className="cv-input w-24 rounded-lg px-2 py-1 font-mono" />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-sm">
                  <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]">
                    <div className="text-[11px] font-sans text-[var(--cv-text-subtle)]">f({xVal})</div>
                    <div className="font-semibold text-lg mt-0.5 tabular-nums">{formatNumber(calc.y0, 6)}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]">
                    <div className="text-[11px] font-sans text-[var(--cv-text-subtle)]">First Derivative f′({xVal})</div>
                    <div className="font-semibold text-lg mt-0.5 tabular-nums text-[var(--cv-accent)]">{formatNumber(calc.d1, 6)}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]">
                    <div className="text-[11px] font-sans text-[var(--cv-text-subtle)]">Second Derivative f″({xVal})</div>
                    <div className="font-semibold text-lg mt-0.5 tabular-nums">{formatNumber(calc.d2, 6)}</div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  <div className="p-3 rounded-xl border border-[var(--cv-border)]">
                    <div className="font-sans text-[var(--cv-text-subtle)] mb-1">Tangent Line Equation</div>
                    {calc.tangent}
                  </div>
                  <div className="p-3 rounded-xl border border-[var(--cv-border)]">
                    <div className="font-sans text-[var(--cv-text-subtle)] mb-1">Normal Line Equation</div>
                    {calc.normal}
                  </div>
                </div>
                <button type="button" onClick={() => addHistory('calculus', `d/dx(${expr}) at x=${xVal}`, formatNumber(calc.d1, 6))} className="cv-key-primary px-4 py-2 rounded-lg text-xs font-semibold">
                  Save Derivative to History
                </button>
              </div>
            )}

            {tab === 'int' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <label className="flex items-center gap-2">Lower a <input type="number" step="0.5" value={lower} onChange={(e) => setLower(Number(e.target.value))} className="cv-input w-20 rounded-lg px-2 py-1 font-mono" /></label>
                  <label className="flex items-center gap-2">Upper b <input type="number" step="0.5" value={upper} onChange={(e) => setUpper(Number(e.target.value))} className="cv-input w-20 rounded-lg px-2 py-1 font-mono" /></label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-sm">
                  <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]">
                    <div className="text-[11px] font-sans text-[var(--cv-text-subtle)]">Simpson’s Rule (n=200)</div>
                    <div className="font-semibold text-xl mt-0.5 text-[var(--cv-accent)] tabular-nums">{formatNumber(calc.simpson, 7)}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]">
                    <div className="text-[11px] font-sans text-[var(--cv-text-subtle)]">Trapezoidal Rule (n=200)</div>
                    <div className="font-semibold text-xl mt-0.5 tabular-nums">{formatNumber(calc.trap, 7)}</div>
                  </div>
                </div>
                {integralSvg && (
                  <svg viewBox={`0 0 ${integralSvg.w} ${integralSvg.h}`} className="w-full h-44 rounded-xl border border-[var(--cv-border)] bg-[var(--cv-surface)]">
                    <line x1="0" y1={integralSvg.yZero} x2={integralSvg.w} y2={integralSvg.yZero} stroke="currentColor" strokeOpacity="0.3" />
                    <path d={integralSvg.shadePath} fill="rgba(2,132,199,0.22)" />
                    <polyline points={integralSvg.line} fill="none" stroke="#0284c7" strokeWidth="2.2" />
                  </svg>
                )}
              </div>
            )}

            {tab === 'limit' && (
              <div className="space-y-4">
                <label className="flex items-center gap-2 text-xs">
                  <span>As x →</span>
                  <input type="number" step="0.5" value={limitPoint} onChange={(e) => setLimitPoint(Number(e.target.value))} className="cv-input w-24 rounded-lg px-2 py-1 font-mono" />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-sm">
                  <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]">
                    <div className="text-[11px] font-sans text-[var(--cv-text-subtle)]">Left-hand limit (x→a⁻)</div>
                    <div className="font-semibold text-lg tabular-nums">{formatNumber(calc.limL, 6)}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]">
                    <div className="text-[11px] font-sans text-[var(--cv-text-subtle)]">Right-hand limit (x→a⁺)</div>
                    <div className="font-semibold text-lg tabular-nums">{formatNumber(calc.limR, 6)}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]">
                    <div className="text-[11px] font-sans text-[var(--cv-text-subtle)]">Two-sided limit</div>
                    <div className="font-semibold text-lg text-[var(--cv-accent)] tabular-nums">
                      {calc.limExists ? formatNumber((calc.limL + calc.limR) / 2, 6) : 'DNE'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'taylor' && (
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-xs">
                  <span>Order n =</span>
                  <input type="number" min={1} max={6} value={taylorOrder} onChange={(e) => setTaylorOrder(Number(e.target.value))} className="cv-input w-16 rounded-lg px-2 py-1 font-mono" />
                </label>
                <div className="p-4 rounded-xl bg-[var(--cv-surface-muted)] font-mono text-sm text-[var(--cv-text)]">
                  P<sub>{taylorOrder}</sub>(x) ≈ {calc.taylorPoly}
                </div>
                <p className="text-xs text-[var(--cv-text-subtle)]">
                  Maclaurin expansion centered at x = 0, computed numerically via finite differences.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
