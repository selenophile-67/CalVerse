import React, { useMemo, useState } from 'react';
import { factorial, formatNumber } from '../../core/mathEngine';
import { normalCDF, normalPDF } from '../../core/mathUtils';

export const ProbabilityCalculator: React.FC = () => {
  const [tab, setTab] = useState<'comb' | 'dist' | 'bayes' | 'sim'>('comb');
  const [n, setN] = useState(10);
  const [r, setR] = useState(3);
  const [p, setP] = useState(0.5);
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1);
  const [zVal, setZVal] = useState(1.96);
  const [lambda, setLambda] = useState(3);

  // Bayes inputs
  const [pA, setPA] = useState(0.01);
  const [pBgivenA, setPBgivenA] = useState(0.95);
  const [pBgivenNotA, setPBgivenNotA] = useState(0.05);

  // Simulators
  const [simResult, setSimResult] = useState<string>('Click a simulator below to run trials.');

  const comb = useMemo(() => {
    try {
      const nFact = factorial(n);
      const nPr = n >= r && r >= 0 ? nFact / factorial(n - r) : 0;
      const nCr = n >= r && r >= 0 ? nPr / factorial(r) : 0;
      const binomPmf = n >= r && r >= 0 ? nCr * Math.pow(p, r) * Math.pow(1 - p, n - r) : 0;
      return { nFact, nPr, nCr, binomPmf };
    } catch { return null; }
  }, [n, r, p]);

  const bayes = useMemo(() => {
    const pB = pBgivenA * pA + pBgivenNotA * (1 - pA);
    return { pB, pAgivenB: pB > 0 ? (pBgivenA * pA) / pB : 0 };
  }, [pA, pBgivenA, pBgivenNotA]);

  const poisson = useMemo(() => {
    try { return (Math.pow(lambda, r) * Math.exp(-lambda)) / factorial(r); }
    catch { return 0; }
  }, [lambda, r]);

  const runCoins = (trials: number) => {
    let heads = 0;
    for (let i = 0; i < trials; i++) if (Math.random() < 0.5) heads++;
    setSimResult(`${trials.toLocaleString()} coin tosses → Heads: ${heads} (${((heads / trials) * 100).toFixed(2)}%), Tails: ${trials - heads}`);
  };

  const runDice = (trials: number) => {
    const counts = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < trials; i++) counts[Math.floor(Math.random() * 6)]++;
    setSimResult(`${trials.toLocaleString()} dice rolls → ${counts.map((c, i) => `${i + 1}: ${c}`).join(' · ')}`);
  };

  const runMonteCarloPi = (trials: number) => {
    let inside = 0;
    for (let i = 0; i < trials; i++) {
      const x = Math.random();
      const y = Math.random();
      if (x * x + y * y <= 1) inside++;
    }
    const piEst = (4 * inside) / trials;
    setSimResult(`Monte Carlo π (${trials.toLocaleString()} pts) → π ≈ ${piEst.toFixed(5)} (error ${Math.abs(piEst - Math.PI).toFixed(5)})`);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[var(--cv-surface-muted)] w-fit">
        {[
          ['comb', 'Combinatorics'], ['dist', 'Distributions'], ['bayes', "Bayes' Theorem"], ['sim', 'Simulators'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as typeof tab)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md ${
              tab === id ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-xs' : 'text-[var(--cv-text-muted)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'comb' && (
        <div className="cv-surface rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-3 gap-3 text-xs">
            <label>n <input type="number" min={0} max={100} value={n} onChange={(e) => setN(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>r / k <input type="number" min={0} max={100} value={r} onChange={(e) => setR(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>Prob p <input type="number" min={0} max={1} step={0.05} value={p} onChange={(e) => setP(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
          </div>
          {comb && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-sm">
              <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]"><div className="text-[11px] font-sans text-[var(--cv-text-subtle)]">n!</div><div className="font-semibold">{formatNumber(comb.nFact, 6)}</div></div>
              <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]"><div className="text-[11px] font-sans text-[var(--cv-text-subtle)]">Permutations nPr</div><div className="font-semibold">{formatNumber(comb.nPr, 8)}</div></div>
              <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]"><div className="text-[11px] font-sans text-[var(--cv-text-subtle)]">Combinations nCr</div><div className="font-semibold text-[var(--cv-accent)]">{formatNumber(comb.nCr, 8)}</div></div>
              <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]"><div className="text-[11px] font-sans text-[var(--cv-text-subtle)]">Binomial P(X={r})</div><div className="font-semibold">{formatNumber(comb.binomPmf, 6)}</div></div>
            </div>
          )}
        </div>
      )}

      {tab === 'dist' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="cv-surface rounded-2xl p-5 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-[var(--cv-text)]">Normal Distribution N(μ, σ²)</h3>
            <div className="grid grid-cols-3 gap-2">
              <label>μ <input type="number" value={mu} onChange={(e) => setMu(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
              <label>σ <input type="number" min={0.01} step={0.1} value={sigma} onChange={(e) => setSigma(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
              <label>x <input type="number" step={0.1} value={zVal} onChange={(e) => setZVal(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
            </div>
            <div className="font-mono text-sm space-y-1 pt-2">
              <div>PDF f({zVal}) = <strong>{normalPDF(zVal, mu, sigma).toFixed(6)}</strong></div>
              <div>CDF P(X ≤ {zVal}) = <strong className="text-[var(--cv-accent)]">{normalCDF(zVal, mu, sigma).toFixed(6)}</strong></div>
            </div>
          </div>
          <div className="cv-surface rounded-2xl p-5 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-[var(--cv-text)]">Poisson Distribution P(λ)</h3>
            <div className="grid grid-cols-2 gap-2">
              <label>λ (rate) <input type="number" min={0.1} step={0.5} value={lambda} onChange={(e) => setLambda(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
              <label>k (events) <input type="number" min={0} max={50} value={r} onChange={(e) => setR(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
            </div>
            <div className="font-mono text-sm pt-2">
              P(X = {r}) = <strong className="text-[var(--cv-accent)]">{poisson.toFixed(6)}</strong>
            </div>
          </div>
        </div>
      )}

      {tab === 'bayes' && (
        <div className="cv-surface rounded-2xl p-5 max-w-2xl space-y-4 text-xs">
          <h3 className="text-sm font-semibold text-[var(--cv-text)]">Bayes’ Theorem Posterior</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label>Prior P(A)<input type="number" min={0} max={1} step={0.01} value={pA} onChange={(e) => setPA(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>Likelihood P(B|A)<input type="number" min={0} max={1} step={0.01} value={pBgivenA} onChange={(e) => setPBgivenA(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>False Pos P(B|¬A)<input type="number" min={0} max={1} step={0.01} value={pBgivenNotA} onChange={(e) => setPBgivenNotA(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
          </div>
          <div className="grid grid-cols-2 gap-3 font-mono text-sm">
            <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]"><div className="text-[11px] font-sans text-[var(--cv-text-subtle)]">Total P(B)</div><div className="font-semibold">{(bayes.pB * 100).toFixed(3)}%</div></div>
            <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]"><div className="text-[11px] font-sans text-[var(--cv-text-subtle)]">Posterior P(A|B)</div><div className="font-semibold text-[var(--cv-accent)]">{(bayes.pAgivenB * 100).toFixed(3)}%</div></div>
          </div>
        </div>
      )}

      {tab === 'sim' && (
        <div className="cv-surface rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => runCoins(1000)} className="cv-key px-3 py-2 rounded-lg text-xs font-semibold">Toss 1,000 Coins</button>
            <button type="button" onClick={() => runDice(6000)} className="cv-key px-3 py-2 rounded-lg text-xs font-semibold">Roll 6,000 Dice</button>
            <button type="button" onClick={() => runMonteCarloPi(25000)} className="cv-key-primary px-3 py-2 rounded-lg text-xs font-semibold">Monte Carlo π (25k pts)</button>
          </div>
          <div className="p-4 rounded-xl bg-[var(--cv-surface-muted)] font-mono text-sm text-[var(--cv-text)]">
            {simResult}
          </div>
        </div>
      )}
    </div>
  );
};
