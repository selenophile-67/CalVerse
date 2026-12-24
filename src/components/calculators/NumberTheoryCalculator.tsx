import React, { useMemo, useState } from 'react';
import {
  bigLcm, extendedGcd, fastFibonacci, fromRoman, getDivisors,
  isPrime, modPow, primeFactorize, sievePrimes, toRoman,
} from '../../core/mathUtils';
import { useCalc } from '../../context/CalcContext';

export const NumberTheoryCalculator: React.FC = () => {
  const { addHistory } = useCalc();
  const [n, setN] = useState(48);
  const [m, setM] = useState(18);
  const [exp, setExp] = useState(13);
  const [modVal, setModVal] = useState(17);
  const [romanIn, setRomanIn] = useState('2026');
  const [sieveLimit, setSieveLimit] = useState(100);
  const [fibN, setFibN] = useState(25);

  const gcdRes = useMemo(() => {
    try { return extendedGcd(BigInt(Math.round(n)), BigInt(Math.round(m))); }
    catch { return null; }
  }, [n, m]);

  const lcmRes = useMemo(() => {
    try { return bigLcm(BigInt(Math.round(n)), BigInt(Math.round(m))); }
    catch { return 0n; }
  }, [n, m]);

  const analysis = useMemo(() => {
    const absN = Math.abs(Math.floor(n));
    const digits = String(absN).split('').map(Number);
    const sumDigits = digits.reduce((a, b) => a + b, 0);
    const armstrongSum = digits.reduce((a, d) => a + d ** digits.length, 0);
    const rev = Number(String(absN).split('').reverse().join(''));
    const divs = absN <= 100000 ? getDivisors(absN) : [];
    const divSum = divs.reduce((a, b) => a + b, 0);
    const digitalRoot = absN === 0 ? 0 : 1 + ((absN - 1) % 9);
    return {
      prime: absN >= 2 ? isPrime(BigInt(absN)) : false,
      factors: absN <= 1e12 ? primeFactorize(absN) : [],
      divs,
      divSum,
      perfect: absN > 0 && divSum - absN === absN,
      armstrong: armstrongSum === absN,
      palindrome: rev === absN,
      digitalRoot,
      sumDigits,
      rev,
    };
  }, [n]);

  const modRes = useMemo(() => {
    try {
      const mv = BigInt(Math.max(1, Math.round(modVal)));
      const pow = modPow(BigInt(Math.round(n)), BigInt(Math.max(0, Math.round(exp))), mv);
      const eg = extendedGcd(BigInt(Math.round(n)), mv);
      const inv = eg.g === 1n ? ((eg.x % mv) + mv) % mv : null;
      return { pow, inv };
    } catch { return null; }
  }, [n, exp, modVal]);

  const romanOut = useMemo(() => {
    const t = romanIn.trim();
    if (/^\d+$/.test(t)) return toRoman(Number(t));
    try { return String(fromRoman(t)); }
    catch { return 'Invalid numeral'; }
  }, [romanIn]);

  const primesList = useMemo(() => sievePrimes(Math.min(500, sieveLimit)), [sieveLimit]);
  const fibVal = useMemo(() => fastFibonacci(Math.min(500, fibN)), [fibN]);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="cv-surface rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <label>Integer A (n)<input type="number" value={n} onChange={(e) => setN(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono text-base" /></label>
        <label>Integer B (m)<input type="number" value={m} onChange={(e) => setM(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono text-base" /></label>
        <label>Exponent (e)<input type="number" value={exp} onChange={(e) => setExp(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono text-base" /></label>
        <label>Modulus (mod)<input type="number" min={1} value={modVal} onChange={(e) => setModVal(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono text-base" /></label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="cv-surface rounded-2xl p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--cv-text)]">GCD / LCM & Extended Euclid</h3>
            {gcdRes && (
              <button type="button" onClick={() => addHistory('number-theory', `GCD(${n}, ${m})`, gcdRes.g.toString())} className="text-[var(--cv-accent)] hover:underline">Save</button>
            )}
          </div>
          {gcdRes && (
            <div className="font-mono space-y-1 text-sm">
              <div>GCD(n, m) = <strong className="text-[var(--cv-accent)]">{gcdRes.g.toString()}</strong></div>
              <div>LCM(n, m) = <strong>{lcmRes.toString()}</strong></div>
              <div className="text-xs text-[var(--cv-text-subtle)] pt-1">
                Bézout: ({n})({gcdRes.x.toString()}) + ({m})({gcdRes.y.toString()}) = {gcdRes.g.toString()}
              </div>
              <div className="pt-2 border-t border-[var(--cv-border)] text-[11px] text-[var(--cv-text-muted)] space-y-0.5 max-h-28 overflow-y-auto">
                {gcdRes.steps.map((s, i) => <div key={i}>{s}</div>)}
              </div>
            </div>
          )}
        </div>

        <div className="cv-surface rounded-2xl p-4 space-y-2 text-xs">
          <h3 className="text-sm font-semibold text-[var(--cv-text)]">Properties of {Math.abs(Math.floor(n))}</h3>
          <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
            <div>Prime: <strong>{analysis.prime ? 'Yes' : 'No'}</strong></div>
            <div>Perfect: <strong>{analysis.perfect ? 'Yes' : 'No'}</strong></div>
            <div>Armstrong: <strong>{analysis.armstrong ? 'Yes' : 'No'}</strong></div>
            <div>Palindrome: <strong>{analysis.palindrome ? 'Yes' : 'No'}</strong></div>
            <div>Digit sum: <strong>{analysis.sumDigits}</strong></div>
            <div>Digital root: <strong>{analysis.digitalRoot}</strong></div>
            <div>Reversed: <strong>{analysis.rev}</strong></div>
            <div>Divisors: <strong>{analysis.divs.length}</strong></div>
          </div>
          <div className="pt-2 border-t border-[var(--cv-border)] font-mono text-[11px]">
            <div className="text-[var(--cv-text-subtle)]">Prime Factorization:</div>
            <div className="font-semibold text-[var(--cv-text)] mt-0.5">
              {analysis.factors.length
                ? analysis.factors.map((f) => (f.exp > 1 ? `${f.factor}^${f.exp}` : `${f.factor}`)).join(' × ')
                : 'N/A'}
            </div>
          </div>
          <div className="font-mono text-[11px] text-[var(--cv-text-muted)] max-h-16 overflow-y-auto">
            Divisors ({analysis.divSum} sum): {analysis.divs.slice(0, 30).join(', ')}{analysis.divs.length > 30 ? '…' : ''}
          </div>
        </div>

        <div className="cv-surface rounded-2xl p-4 space-y-3 text-xs">
          <h3 className="text-sm font-semibold text-[var(--cv-text)]">Modular Arithmetic</h3>
          {modRes && (
            <div className="font-mono text-sm space-y-1.5">
              <div>{n}^{exp} mod {modVal} = <strong className="text-[var(--cv-accent)]">{modRes.pow.toString()}</strong></div>
              <div>{n}⁻¹ mod {modVal} = <strong>{modRes.inv !== null ? modRes.inv.toString() : 'Does not exist'}</strong></div>
            </div>
          )}
          <div className="pt-2 border-t border-[var(--cv-border)] space-y-1.5">
            <label className="block">Roman Numeral ↔ Integer</label>
            <div className="flex gap-2 items-center">
              <input value={romanIn} onChange={(e) => setRomanIn(e.target.value)} className="cv-input flex-1 rounded-lg px-2.5 py-1.5 font-mono" />
              <span className="font-mono font-semibold text-[var(--cv-accent)] shrink-0">{romanOut}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="cv-surface rounded-2xl p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--cv-text)]">Sieve of Eratosthenes</h3>
            <label className="flex items-center gap-1.5">
              Limit <input type="number" min={10} max={500} value={sieveLimit} onChange={(e) => setSieveLimit(Number(e.target.value))} className="cv-input w-16 rounded px-1.5 py-0.5 font-mono" />
            </label>
          </div>
          <div className="font-mono text-[11px] text-[var(--cv-text-muted)] max-h-28 overflow-y-auto leading-relaxed">
            {primesList.join(', ')}
          </div>
          <div className="text-[11px] text-[var(--cv-text-subtle)]">{primesList.length} primes found up to {Math.min(500, sieveLimit)}</div>
        </div>

        <div className="cv-surface rounded-2xl p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--cv-text)]">Fast Fibonacci F(n)</h3>
            <label className="flex items-center gap-1.5">
              n <input type="number" min={0} max={500} value={fibN} onChange={(e) => setFibN(Number(e.target.value))} className="cv-input w-16 rounded px-1.5 py-0.5 font-mono" />
            </label>
          </div>
          <div className="font-mono text-sm font-semibold text-[var(--cv-text)] break-all max-h-28 overflow-y-auto tabular-nums">
            F({Math.min(500, fibN)}) = {fibVal.toString()}
          </div>
        </div>
      </div>
    </div>
  );
};
