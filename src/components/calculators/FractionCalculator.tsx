import React, { useMemo, useState } from 'react';
import { bigLcm, fractionToMixedString, parseFractionInput, simplifyFraction } from '../../core/mathUtils';
import type { CalcStep } from '../../types';
import { MathText } from '../MathText';
import { StepViewer } from '../StepViewer';

export const FractionCalculator: React.FC = () => {
  const [inA, setInA] = useState('1 2/3');
  const [inB, setInB] = useState('3/4');
  const [op, setOp] = useState<'+' | '-' | '*' | '/' | 'cmp'>('+');

  const calc = useMemo(() => {
    try {
      const a = parseFractionInput(inA);
      const b = parseFractionInput(inB);
      const steps: CalcStep[] = [];
      let res = a;
      let compareText = '';

      if (op === '+' || op === '-') {
        const lcd = bigLcm(a.den, b.den);
        const aScaled = a.num * (lcd / a.den);
        const bScaled = b.num * (lcd / b.den);
        steps.push({ title: 'Convert to Improper Fractions', expression: `${a.num}/${a.den} and ${b.num}/${b.den}` });
        steps.push({ title: 'Least Common Denominator (LCD)', expression: `LCD(${a.den}, ${b.den}) = ${lcd}` });
        steps.push({ title: 'Rewrite & Combine Numerators', expression: `(${aScaled} ${op} ${bScaled}) / ${lcd}` });
        res = simplifyFraction({ num: op === '+' ? aScaled + bScaled : aScaled - bScaled, den: lcd });
      } else if (op === '*') {
        steps.push({ title: 'Multiply Numerators & Denominators', expression: `(${a.num} × ${b.num}) / (${a.den} × ${b.den})` });
        res = simplifyFraction({ num: a.num * b.num, den: a.den * b.den });
      } else if (op === '/') {
        if (b.num === 0n) throw new Error('Cannot divide by zero fraction');
        steps.push({ title: 'Multiply by Reciprocal', expression: `(${a.num}/${a.den}) × (${b.den}/${b.num})` });
        res = simplifyFraction({ num: a.num * b.den, den: a.den * b.num });
      } else {
        const left = a.num * b.den;
        const right = b.num * a.den;
        compareText = left > right ? `${inA} > ${inB}` : left < right ? `${inA} < ${inB}` : `${inA} = ${inB}`;
        steps.push({ title: 'Cross-Multiply', expression: `${a.num}×${b.den} = ${left} vs ${b.num}×${a.den} = ${right}` });
      }

      const decimal = Number(res.num) / Number(res.den);
      steps.push({ title: 'Simplified Result', latex: `\\frac{${res.num}}{${res.den}} = ${fractionToMixedString(res).replace(' ', '\\;')}`, expression: '' });

      return {
        res,
        mixed: fractionToMixedString(res),
        decimal,
        percent: decimal * 100,
        compareText,
        steps,
        error: '',
      };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Invalid fraction input' };
    }
  }, [inA, inB, op]);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="cv-surface rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end text-xs">
          <label className="space-y-1">
            <span>Fraction A (e.g. 1 2/3, -3/5, 0.75)</span>
            <input value={inA} onChange={(e) => setInA(e.target.value)} className="cv-input w-full rounded-xl px-3 py-2.5 font-mono text-base" />
          </label>
          <div className="flex justify-center gap-1 p-1 rounded-lg bg-[var(--cv-surface-muted)]">
            {([['+', '+'], ['-', '−'], ['*', '×'], ['/', '÷'], ['cmp', 'Compare']] as const).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setOp(id)}
                className={`px-2.5 py-2 rounded-md font-mono font-semibold text-xs ${
                  op === id ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-xs' : 'text-[var(--cv-text-muted)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <label className="space-y-1">
            <span>Fraction B</span>
            <input value={inB} onChange={(e) => setInB(e.target.value)} className="cv-input w-full rounded-xl px-3 py-2.5 font-mono text-base" />
          </label>
        </div>

        {calc.error ? (
          <p className="text-sm text-red-500">{calc.error}</p>
        ) : (
          <div className="pt-4 border-t border-[var(--cv-border)] grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <div className="p-4 rounded-xl bg-[var(--cv-surface-muted)] text-center">
              <div className="text-[11px] text-[var(--cv-text-subtle)] mb-1">{op === 'cmp' ? 'Comparison' : 'Exact Fraction'}</div>
              {op === 'cmp' ? (
                <div className="font-mono text-lg font-semibold">{calc.compareText}</div>
              ) : (
                <MathText latex={`\\frac{${calc.res!.num}}{${calc.res!.den}}`} display />
              )}
            </div>
            <div className="p-4 rounded-xl bg-[var(--cv-surface-muted)] text-center">
              <div className="text-[11px] text-[var(--cv-text-subtle)]">Mixed Number</div>
              <div className="font-mono text-xl font-semibold mt-1">{calc.mixed}</div>
            </div>
            <div className="p-4 rounded-xl bg-[var(--cv-surface-muted)] text-center">
              <div className="text-[11px] text-[var(--cv-text-subtle)]">Decimal · Percent</div>
              <div className="font-mono text-lg font-semibold mt-1 tabular-nums">
                {calc.decimal!.toFixed(5)} · {calc.percent!.toFixed(2)}%
              </div>
            </div>
          </div>
        )}
      </div>

      {!calc.error && calc.steps && <StepViewer steps={calc.steps} title="Step-by-Step Fraction Work" />}
    </div>
  );
};
