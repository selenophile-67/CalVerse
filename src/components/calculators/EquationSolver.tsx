import React, { useMemo, useState } from 'react';
import { compileFunction, formatNumber } from '../../core/mathEngine';
import type { CalcStep } from '../../types';
import { useCalc } from '../../context/CalcContext';
import { StepViewer } from '../StepViewer';

export const EquationSolver: React.FC = () => {
  const { addHistory } = useCalc();
  const [mode, setMode] = useState<'linear' | 'quadratic' | 'cubic' | 'system2' | 'nonlinear' | 'inequality'>('quadratic');

  // Linear ax + b = c
  const [linA, setLinA] = useState(2);
  const [linB, setLinB] = useState(-4);
  const [linC, setLinC] = useState(10);

  // Quadratic ax^2 + bx + c = 0
  const [qA, setQA] = useState(1);
  const [qB, setQB] = useState(-5);
  const [qC, setQC] = useState(6);

  // Cubic ax^3 + bx^2 + cx + d = 0
  const [cuA, setCuA] = useState(1);
  const [cuB, setCuB] = useState(-6);
  const [cuC, setCuC] = useState(11);
  const [cuD, setCuD] = useState(-6);

  // 2x2 system
  const [s, setS] = useState({ a1: 2, b1: 1, c1: 5, a2: 1, b2: -1, c2: 1 });

  // Nonlinear f(x) = 0
  const [nlExpr, setNlExpr] = useState('x^3 - x - 2');
  const [nlGuess, setNlGuess] = useState(1.5);

  // Quadratic inequality ax^2 + bx + c [op] 0
  const [ineqOp, setIneqOp] = useState<'<' | '<=' | '>' | '>='>('>');

  const output = useMemo(() => {
    const steps: CalcStep[] = [];
    if (mode === 'linear') {
      steps.push({ title: 'Equation', expression: `${linA}x + (${linB}) = ${linC}` });
      if (linA === 0) {
        return {
          type: 'Linear Equation',
          exact: true,
          summary: linB === linC ? 'Infinite solutions (identity)' : 'No solution (contradiction)',
          steps,
        };
      }
      const x = (linC - linB) / linA;
      steps.push({ title: 'Isolate x', expression: `${linA}x = ${linC} − (${linB}) = ${formatNumber(linC - linB, 8)}` });
      steps.push({ title: 'Divide by coefficient', expression: `x = ${formatNumber(linC - linB, 8)} / ${linA} = ${formatNumber(x, 8)}` });
      steps.push({ title: 'Verification', expression: `${linA}(${formatNumber(x, 6)}) + (${linB}) = ${formatNumber(linA * x + linB, 6)}` });
      return { type: 'Linear Equation', exact: true, summary: `x = ${formatNumber(x, 8)}`, steps };
    }

    if (mode === 'quadratic') {
      steps.push({ title: 'Standard Form', expression: `${qA}x² + (${qB})x + (${qC}) = 0` });
      if (qA === 0) {
        return { type: 'Degenerate Linear', exact: true, summary: qB === 0 ? 'No variable' : `x = ${formatNumber(-qC / qB, 8)}`, steps };
      }
      const D = qB * qB - 4 * qA * qC;
      steps.push({ title: 'Discriminant', expression: `Δ = b² − 4ac = (${qB})² − 4(${qA})(${qC}) = ${formatNumber(D, 8)}` });
      if (D > 0) {
        const sqrtD = Math.sqrt(D);
        const x1 = (-qB + sqrtD) / (2 * qA);
        const x2 = (-qB - sqrtD) / (2 * qA);
        steps.push({ title: 'Quadratic Formula', latex: 'x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}', expression: '' });
        steps.push({ title: 'Two Distinct Real Roots', expression: `x₁ = ${formatNumber(x1, 8)},  x₂ = ${formatNumber(x2, 8)}` });
        steps.push({ title: 'Verification', expression: `f(x₁) = ${formatNumber(qA * x1 * x1 + qB * x1 + qC, 6)}, f(x₂) = ${formatNumber(qA * x2 * x2 + qB * x2 + qC, 6)}` });
        return { type: 'Quadratic (Real Roots)', exact: true, summary: `x₁ = ${formatNumber(x1, 8)},  x₂ = ${formatNumber(x2, 8)}`, steps };
      }
      if (D === 0) {
        const x = -qB / (2 * qA);
        steps.push({ title: 'Repeated Real Root', expression: `x = −b / (2a) = ${formatNumber(x, 8)}` });
        return { type: 'Quadratic (Double Root)', exact: true, summary: `x = ${formatNumber(x, 8)} (multiplicity 2)`, steps };
      }
      const re = -qB / (2 * qA);
      const im = Math.sqrt(-D) / Math.abs(2 * qA);
      steps.push({ title: 'Complex Conjugate Roots', expression: `x = ${formatNumber(re, 6)} ± ${formatNumber(im, 6)}i` });
      return { type: 'Quadratic (Complex Roots)', exact: true, summary: `x = ${formatNumber(re, 6)} ± ${formatNumber(im, 6)}i`, steps };
    }

    if (mode === 'cubic') {
      steps.push({ title: 'Cubic Polynomial', expression: `${cuA}x³ + (${cuB})x² + (${cuC})x + (${cuD}) = 0` });
      if (cuA === 0) return { type: 'Not Cubic (a = 0)', exact: false, summary: 'Set coefficient a ≠ 0', steps };
      const f = (x: number) => cuA * x ** 3 + cuB * x ** 2 + cuC * x + cuD;
      const df = (x: number) => 3 * cuA * x ** 2 + 2 * cuB * x + cuC;
      // Durand-Kerner / scan + Newton for real roots
      const roots: number[] = [];
      for (let x = -50; x <= 50; x += 0.25) {
        const y1 = f(x);
        const y2 = f(x + 0.25);
        if (y1 === 0) roots.push(x);
        else if (y1 * y2 < 0) {
          let r = x + 0.125;
          for (let i = 0; i < 30; i++) {
            const d = df(r);
            if (Math.abs(d) < 1e-12) break;
            r -= f(r) / d;
          }
          if (!roots.some((prev) => Math.abs(prev - r) < 1e-4)) roots.push(r);
        }
      }
      roots.sort((a, b) => a - b);
      steps.push({ title: 'Numerical Scan + Newton-Raphson', expression: `Found ${roots.length} real root(s) in [−50, 50]` });
      roots.forEach((r, i) => {
        steps.push({ title: `Root ${i + 1}`, expression: `x${i + 1} ≈ ${formatNumber(r, 7)}  (residual f = ${formatNumber(f(r), 4)})` });
      });
      return {
        type: 'Cubic Equation',
        exact: false,
        summary: roots.length ? roots.map((r) => formatNumber(r, 6)).join(', ') : 'No real roots found in [−50, 50]',
        steps,
      };
    }

    if (mode === 'system2') {
      const det = s.a1 * s.b2 - s.a2 * s.b1;
      steps.push({ title: 'System of Equations', expression: `${s.a1}x + ${s.b1}y = ${s.c1}  |  ${s.a2}x + ${s.b2}y = ${s.c2}` });
      steps.push({ title: "Cramer's Determinant", expression: `D = (${s.a1})(${s.b2}) − (${s.a2})(${s.b1}) = ${formatNumber(det, 8)}` });
      if (Math.abs(det) < 1e-12) {
        return { type: '2×2 Linear System', exact: true, summary: 'No unique solution (parallel or coincident lines)', steps };
      }
      const dx = s.c1 * s.b2 - s.c2 * s.b1;
      const dy = s.a1 * s.c2 - s.a2 * s.c1;
      const x = dx / det;
      const y = dy / det;
      steps.push({ title: 'Solve for x and y', expression: `x = ${formatNumber(dx, 6)} / ${formatNumber(det, 6)} = ${formatNumber(x, 6)},  y = ${formatNumber(dy, 6)} / ${formatNumber(det, 6)} = ${formatNumber(y, 6)}` });
      return { type: '2×2 Linear System', exact: true, summary: `x = ${formatNumber(x, 6)},  y = ${formatNumber(y, 6)}`, steps };
    }

    if (mode === 'nonlinear') {
      try {
        const fn = compileFunction(nlExpr, 'x', { angleMode: 'RAD' });
        let x = nlGuess;
        const h = 1e-6;
        steps.push({ title: 'Initial Guess', expression: `f(x) = ${nlExpr} = 0,  x₀ = ${x}` });
        let converged = false;
        for (let i = 1; i <= 25; i++) {
          const fx = fn(x);
          const dfx = (fn(x + h) - fn(x - h)) / (2 * h);
          if (!Number.isFinite(fx) || !Number.isFinite(dfx) || Math.abs(dfx) < 1e-12) break;
          const next = x - fx / dfx;
          if (i <= 5) steps.push({ title: `Iteration ${i}`, expression: `x${i} = ${formatNumber(next, 8)}  (f = ${formatNumber(fn(next), 4)})` });
          if (Math.abs(next - x) < 1e-9) { x = next; converged = true; break; }
          x = next;
        }
        return {
          type: 'Nonlinear Equation (Newton-Raphson)',
          exact: false,
          summary: converged ? `x ≈ ${formatNumber(x, 8)}` : 'Did not converge from initial guess — try a closer value',
          steps,
        };
      } catch (e) {
        return { type: 'Nonlinear Equation', exact: false, summary: e instanceof Error ? e.message : 'Invalid expression', steps };
      }
    }

    // Quadratic inequality
    const D = qB * qB - 4 * qA * qC;
    steps.push({ title: 'Inequality', expression: `${qA}x² + (${qB})x + (${qC}) ${ineqOp} 0` });
    steps.push({ title: 'Discriminant', expression: `Δ = ${formatNumber(D, 6)}` });
    let summary = '';
    const openUp = qA > 0;
    const wantPos = ineqOp === '>' || ineqOp === '>=';
    const brL = ineqOp.includes('=') ? '[' : '(';
    const brR = ineqOp.includes('=') ? ']' : ')';
    if (qA === 0) {
      summary = 'Set a ≠ 0 for a quadratic inequality';
    } else if (D < 0) {
      summary = (openUp && wantPos) || (!openUp && !wantPos) ? 'All real numbers (−∞, ∞)' : 'No real solution (∅)';
    } else {
      const r1 = (-qB - Math.sqrt(D)) / (2 * qA);
      const r2 = (-qB + Math.sqrt(D)) / (2 * qA);
      const lo = Math.min(r1, r2), hi = Math.max(r1, r2);
      const outside = (openUp && wantPos) || (!openUp && !wantPos);
      summary = outside
        ? `(−∞, ${formatNumber(lo, 4)}${brR} ∪ ${brL}${formatNumber(hi, 4)}, ∞)`
        : `${brL}${formatNumber(lo, 4)}, ${formatNumber(hi, 4)}${brR}`;
      steps.push({ title: 'Critical Points', expression: `r₁ = ${formatNumber(lo, 5)},  r₂ = ${formatNumber(hi, 5)}` });
    }
    return { type: 'Quadratic Inequality', exact: true, summary, steps };
  }, [mode, linA, linB, linC, qA, qB, qC, cuA, cuB, cuC, cuD, s, nlExpr, nlGuess, ineqOp]);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[var(--cv-surface-muted)] w-fit">
        {[
          { id: 'linear', label: 'Linear' },
          { id: 'quadratic', label: 'Quadratic' },
          { id: 'cubic', label: 'Cubic' },
          { id: 'system2', label: '2×2 System' },
          { id: 'nonlinear', label: 'Nonlinear' },
          { id: 'inequality', label: 'Inequality' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setMode(t.id as typeof mode)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
              mode === t.id ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-xs' : 'text-[var(--cv-text-muted)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="cv-surface rounded-2xl p-5 space-y-4">
        {mode === 'linear' && (
          <div className="grid grid-cols-3 gap-3 text-xs">
            <label className="space-y-1"><span>a</span><input type="number" value={linA} onChange={(e) => setLinA(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label className="space-y-1"><span>b</span><input type="number" value={linB} onChange={(e) => setLinB(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label className="space-y-1"><span>c (in ax + b = c)</span><input type="number" value={linC} onChange={(e) => setLinC(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
          </div>
        )}

        {(mode === 'quadratic' || mode === 'inequality') && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <label className="space-y-1"><span>a (x²)</span><input type="number" value={qA} onChange={(e) => setQA(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label className="space-y-1"><span>b (x)</span><input type="number" value={qB} onChange={(e) => setQB(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label className="space-y-1"><span>c</span><input type="number" value={qC} onChange={(e) => setQC(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            {mode === 'inequality' && (
              <label className="space-y-1">
                <span>Operator</span>
                <select value={ineqOp} onChange={(e) => setIneqOp(e.target.value as typeof ineqOp)} className="cv-input w-full rounded-lg px-3 py-2 font-mono">
                  <option value="<">&lt; 0</option>
                  <option value="<=">≤ 0</option>
                  <option value=">">&gt; 0</option>
                  <option value=">=">≥ 0</option>
                </select>
              </label>
            )}
          </div>
        )}

        {mode === 'cubic' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <label className="space-y-1"><span>a (x³)</span><input type="number" value={cuA} onChange={(e) => setCuA(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label className="space-y-1"><span>b (x²)</span><input type="number" value={cuB} onChange={(e) => setCuB(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label className="space-y-1"><span>c (x)</span><input type="number" value={cuC} onChange={(e) => setCuC(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label className="space-y-1"><span>d</span><input type="number" value={cuD} onChange={(e) => setCuD(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
          </div>
        )}

        {mode === 'system2' && (
          <div className="space-y-2 text-xs">
            <div className="grid grid-cols-3 gap-2">
              <label>a₁<input type="number" value={s.a1} onChange={(e) => setS({ ...s, a1: Number(e.target.value) })} className="cv-input w-full rounded-lg px-2 py-1.5 font-mono" /></label>
              <label>b₁<input type="number" value={s.b1} onChange={(e) => setS({ ...s, b1: Number(e.target.value) })} className="cv-input w-full rounded-lg px-2 py-1.5 font-mono" /></label>
              <label>c₁<input type="number" value={s.c1} onChange={(e) => setS({ ...s, c1: Number(e.target.value) })} className="cv-input w-full rounded-lg px-2 py-1.5 font-mono" /></label>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <label>a₂<input type="number" value={s.a2} onChange={(e) => setS({ ...s, a2: Number(e.target.value) })} className="cv-input w-full rounded-lg px-2 py-1.5 font-mono" /></label>
              <label>b₂<input type="number" value={s.b2} onChange={(e) => setS({ ...s, b2: Number(e.target.value) })} className="cv-input w-full rounded-lg px-2 py-1.5 font-mono" /></label>
              <label>c₂<input type="number" value={s.c2} onChange={(e) => setS({ ...s, c2: Number(e.target.value) })} className="cv-input w-full rounded-lg px-2 py-1.5 font-mono" /></label>
            </div>
          </div>
        )}

        {mode === 'nonlinear' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="sm:col-span-2 space-y-1">
              <span>f(x) = 0</span>
              <input value={nlExpr} onChange={(e) => setNlExpr(e.target.value)} className="cv-input w-full rounded-lg px-3 py-2 font-mono" />
            </label>
            <label className="space-y-1">
              <span>Initial Guess x₀</span>
              <input type="number" step="0.1" value={nlGuess} onChange={(e) => setNlGuess(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" />
            </label>
          </div>
        )}

        <div className="pt-4 border-t border-[var(--cv-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs text-[var(--cv-text-subtle)]">
              {output.type} · {output.exact ? 'Exact solution' : 'Numerical approximation'}
            </div>
            <div className="text-2xl font-mono font-semibold text-[var(--cv-text)] mt-1 tabular-nums">
              {output.summary}
            </div>
          </div>
          <button
            type="button"
            onClick={() => addHistory('solver', output.type, output.summary)}
            className="cv-key-primary px-4 py-2 rounded-lg text-xs font-semibold shrink-0"
          >
            Save to History
          </button>
        </div>
      </div>

      <StepViewer steps={output.steps} title="Solution Steps & Verification" />
    </div>
  );
};
