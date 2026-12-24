import React, { useMemo, useState } from 'react';
import {
  cAbs, cAdd, cArg, cConj, cDiv, cExp, cFormat, cLog, cMul, cPow, cRoots, cSub, type Complex,
} from '../../core/mathUtils';

export const ComplexCalculator: React.FC = () => {
  const [z1, setZ1] = useState<Complex>({ re: 3, im: 4 });
  const [z2, setZ2] = useState<Complex>({ re: 1, im: -2 });
  const [powN, setPowN] = useState(2);

  const results = useMemo(() => {
    try {
      return {
        add: cAdd(z1, z2),
        sub: cSub(z1, z2),
        mul: cMul(z1, z2),
        div: cDiv(z1, z2),
        conj1: cConj(z1),
        mag1: cAbs(z1),
        arg1Deg: (cArg(z1) * 180) / Math.PI,
        arg1Rad: cArg(z1),
        pow: cPow(z1, powN),
        exp1: cExp(z1),
        log1: cLog(z1),
        roots: cRoots(z1, Math.max(2, Math.min(6, Math.round(powN)))),
      };
    } catch {
      return null;
    }
  }, [z1, z2, powN]);

  // SVG Argand Diagram
  const scale = useMemo(() => {
    const maxCoord = Math.max(
      4,
      Math.abs(z1.re), Math.abs(z1.im),
      Math.abs(z2.re), Math.abs(z2.im),
      results ? Math.max(Math.abs(results.add.re), Math.abs(results.add.im)) : 4
    ) * 1.25;
    return maxCoord;
  }, [z1, z2, results]);

  const toPx = (re: number, im: number) => ({
    x: 160 + (re / scale) * 140,
    y: 160 - (im / scale) * 140,
  });

  const p1 = toPx(z1.re, z1.im);
  const p2 = toPx(z2.re, z2.im);
  const pSum = results ? toPx(results.add.re, results.add.im) : null;

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <div className="cv-surface rounded-2xl p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <label>z₁ Real (a)<input type="number" step="0.5" value={z1.re} onChange={(e) => setZ1({ ...z1, re: Number(e.target.value) })} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>z₁ Imag (b)<input type="number" step="0.5" value={z1.im} onChange={(e) => setZ1({ ...z1, im: Number(e.target.value) })} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>z₂ Real (c)<input type="number" step="0.5" value={z2.re} onChange={(e) => setZ2({ ...z2, re: Number(e.target.value) })} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>z₂ Imag (d)<input type="number" step="0.5" value={z2.im} onChange={(e) => setZ2({ ...z2, im: Number(e.target.value) })} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
          </div>
          <label className="flex items-center gap-2">
            <span>Power / Root degree n =</span>
            <input type="number" min={2} max={6} value={powN} onChange={(e) => setPowN(Number(e.target.value))} className="cv-input w-16 rounded-lg px-2 py-1 font-mono" />
          </label>
        </div>

        {results && (
          <div className="cv-surface rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            {[
              ['z₁ + z₂', cFormat(results.add)],
              ['z₁ − z₂', cFormat(results.sub)],
              ['z₁ × z₂', cFormat(results.mul)],
              ['z₁ ÷ z₂', cFormat(results.div)],
              ['Conjugate z₁*', cFormat(results.conj1)],
              ['Magnitude |z₁|', results.mag1.toFixed(4)],
              ['Argument arg(z₁)', `${results.arg1Deg.toFixed(2)}° (${results.arg1Rad.toFixed(3)} rad)`],
              ['Polar / Euler', `${results.mag1.toFixed(3)}·e^(i·${results.arg1Rad.toFixed(2)})`],
              [`z₁^${powN} (De Moivre)`, cFormat(results.pow, 3)],
              ['e^(z₁)', cFormat(results.exp1, 3)],
              ['ln(z₁)', cFormat(results.log1, 4)],
            ].map(([k, v]) => (
              <div key={k} className="p-2.5 rounded-lg bg-[var(--cv-surface-muted)]">
                <div className="font-sans text-[11px] text-[var(--cv-text-subtle)]">{k}</div>
                <div className="font-semibold text-[var(--cv-text)] mt-0.5 break-all">{v}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Argand Diagram */}
      <div className="cv-surface rounded-2xl p-5 flex flex-col items-center space-y-3">
        <div className="w-full flex items-center justify-between text-xs">
          <h3 className="text-sm font-semibold text-[var(--cv-text)]">Argand Diagram</h3>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="text-sky-600 font-medium">z₁</span>
            <span className="text-red-500 font-medium">z₂</span>
            <span className="text-emerald-600 font-medium">z₁ + z₂</span>
          </div>
        </div>
        <svg viewBox="0 0 320 320" className="w-full max-w-[340px] aspect-square rounded-xl border border-[var(--cv-border)] bg-[var(--cv-surface)]">
          <line x1="0" y1="160" x2="320" y2="160" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
          <line x1="160" y1="0" x2="160" y2="320" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
          <text x="308" y="152" fontSize="10" textAnchor="end" fill="currentColor" opacity="0.6">Re</text>
          <text x="168" y="14" fontSize="10" fill="currentColor" opacity="0.6">Im</text>

          <line x1="160" y1="160" x2={p1.x} y2={p1.y} stroke="#0284c7" strokeWidth="2.5" />
          <circle cx={p1.x} cy={p1.y} r="5" fill="#0284c7" />
          <text x={p1.x + 7} y={p1.y - 6} fontSize="10" fill="#0284c7" fontWeight="600">z₁</text>

          <line x1="160" y1="160" x2={p2.x} y2={p2.y} stroke="#dc2626" strokeWidth="2.5" />
          <circle cx={p2.x} cy={p2.y} r="5" fill="#dc2626" />
          <text x={p2.x + 7} y={p2.y + 12} fontSize="10" fill="#dc2626" fontWeight="600">z₂</text>

          {pSum && (
            <>
              <line x1="160" y1="160" x2={pSum.x} y2={pSum.y} stroke="#16a34a" strokeWidth="2" strokeDasharray="4 3" />
              <circle cx={pSum.x} cy={pSum.y} r="4.5" fill="#16a34a" />
            </>
          )}
        </svg>
        {results && (
          <div className="w-full text-xs text-[var(--cv-text-subtle)] space-y-1">
            <div className="font-medium text-[var(--cv-text)]">nth Roots of z₁ (n = {Math.max(2, Math.min(6, Math.round(powN)))})</div>
            <div className="font-mono break-words">{results.roots.map((rt, i) => `r${i}=${cFormat(rt, 2)}`).join(' · ')}</div>
          </div>
        )}
      </div>
    </div>
  );
};
