import React, { useMemo, useState } from 'react';
import { useCalc } from '../../context/CalcContext';

export const FinancialCalculator: React.FC = () => {
  const { settings } = useCalc();
  const [tab, setTab] = useState<'emi' | 'compound' | 'sip' | 'gst' | 'cagr' | 'tip'>('emi');
  const [principal, setPrincipal] = useState(250000);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(15);
  const [monthly, setMonthly] = useState(500);
  const [compFreq, setCompFreq] = useState(12);
  const [gstPct, setGstPct] = useState(18);
  const [finalVal, setFinalVal] = useState(400000);
  const [tipPct, setTipPct] = useState(15);
  const [people, setPeople] = useState(4);

  const sym = settings.currency === 'INR' ? '₹' : settings.currency === 'EUR' ? '€' : settings.currency === 'GBP' ? '£' : '$';
  const money = (n: number) => `${sym}${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

  const emiData = useMemo(() => {
    const r = rate / 12 / 100;
    const n = Math.max(1, Math.round(years * 12));
    const emi = r === 0 ? principal / n : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const total = emi * n;
    const interest = total - principal;
    // Build yearly schedule
    let bal = principal;
    const schedule: { year: number; principalPaid: number; interestPaid: number; balance: number }[] = [];
    for (let y = 1; y <= Math.min(30, Math.ceil(n / 12)); y++) {
      let yp = 0, yi = 0;
      for (let m = 0; m < 12 && bal > 0.01; m++) {
        const iPaid = bal * r;
        const pPaid = Math.min(bal, emi - iPaid);
        yi += iPaid; yp += pPaid; bal -= pPaid;
      }
      schedule.push({ year: y, principalPaid: yp, interestPaid: yi, balance: Math.max(0, bal) });
    }
    return { emi, total, interest, schedule };
  }, [principal, rate, years]);

  const compound = useMemo(() => {
    const simpleInt = (principal * rate * years) / 100;
    const amount = principal * Math.pow(1 + rate / 100 / compFreq, compFreq * years);
    return { simpleInt, simpleTotal: principal + simpleInt, amount, interest: amount - principal };
  }, [principal, rate, years, compFreq]);

  const sip = useMemo(() => {
    const r = rate / 12 / 100;
    const n = Math.round(years * 12);
    const invested = monthly * n;
    const future = r === 0 ? invested : monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    return { invested, future, gain: future - invested };
  }, [monthly, rate, years]);

  const cagr = useMemo(() => {
    if (principal <= 0 || finalVal <= 0 || years <= 0) return 0;
    return (Math.pow(finalVal / principal, 1 / years) - 1) * 100;
  }, [principal, finalVal, years]);

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[var(--cv-surface-muted)] w-fit">
        {[
          ['emi', 'Loan EMI'], ['compound', 'Interest'], ['sip', 'SIP Investment'], ['gst', 'GST / Discount'], ['cagr', 'CAGR / ROI'], ['tip', 'Tip & Split'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as typeof tab)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
              tab === id ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-xs' : 'text-[var(--cv-text-muted)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'emi' && (
        <div className="space-y-4">
          <div className="cv-surface rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label>Loan Principal ({sym})<input type="number" value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>Annual Rate (%)<input type="number" step="0.1" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>Tenure (Years)<input type="number" value={years} onChange={(e) => setYears(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="cv-surface rounded-xl p-4"><div className="text-xs text-[var(--cv-text-subtle)]">Monthly EMI</div><div className="font-mono text-2xl font-semibold text-[var(--cv-accent)] tabular-nums mt-1">{money(emiData.emi)}</div></div>
            <div className="cv-surface rounded-xl p-4"><div className="text-xs text-[var(--cv-text-subtle)]">Total Interest</div><div className="font-mono text-2xl font-semibold tabular-nums mt-1">{money(emiData.interest)}</div></div>
            <div className="cv-surface rounded-xl p-4"><div className="text-xs text-[var(--cv-text-subtle)]">Total Payable</div><div className="font-mono text-2xl font-semibold tabular-nums mt-1">{money(emiData.total)}</div></div>
          </div>
          {/* Visual Ratio Bar */}
          <div className="cv-surface rounded-2xl p-4 space-y-2">
            <div className="flex justify-between text-xs text-[var(--cv-text-subtle)]">
              <span>Principal ({((principal / Math.max(1, emiData.total)) * 100).toFixed(1)}%)</span>
              <span>Interest ({((emiData.interest / Math.max(1, emiData.total)) * 100).toFixed(1)}%)</span>
            </div>
            <div className="h-3 rounded-full overflow-hidden flex bg-[var(--cv-surface-muted)]">
              <div style={{ width: `${(principal / Math.max(1, emiData.total)) * 100}%` }} className="bg-sky-600" />
              <div style={{ width: `${(emiData.interest / Math.max(1, emiData.total)) * 100}%` }} className="bg-amber-500" />
            </div>
          </div>
          <div className="cv-surface rounded-2xl p-4 overflow-x-auto">
            <h3 className="text-sm font-semibold mb-2">Year-by-Year Amortization</h3>
            <table className="w-full text-xs font-mono tabular-nums">
              <thead>
                <tr className="border-b border-[var(--cv-border)] text-[var(--cv-text-subtle)]">
                  <th className="py-1.5 text-left">Year</th>
                  <th className="py-1.5 text-right">Principal</th>
                  <th className="py-1.5 text-right">Interest</th>
                  <th className="py-1.5 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--cv-border)]">
                {emiData.schedule.map((row) => (
                  <tr key={row.year}>
                    <td className="py-1.5">{row.year}</td>
                    <td className="py-1.5 text-right">{money(row.principalPaid)}</td>
                    <td className="py-1.5 text-right">{money(row.interestPaid)}</td>
                    <td className="py-1.5 text-right">{money(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'compound' && (
        <div className="cv-surface rounded-2xl p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label>Principal<input type="number" value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>Rate (%)<input type="number" step="0.1" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>Years<input type="number" value={years} onChange={(e) => setYears(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>Compounds/yr
              <select value={compFreq} onChange={(e) => setCompFreq(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono">
                <option value={1}>Annually (1)</option>
                <option value={2}>Semi-annually (2)</option>
                <option value={4}>Quarterly (4)</option>
                <option value={12}>Monthly (12)</option>
                <option value={365}>Daily (365)</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-mono">
            <div className="p-4 rounded-xl bg-[var(--cv-surface-muted)]"><div className="font-sans text-xs text-[var(--cv-text-subtle)]">Compound Maturity Value</div><div className="text-xl font-semibold text-[var(--cv-accent)] mt-1">{money(compound.amount)}</div><div className="text-xs text-[var(--cv-text-subtle)] mt-0.5">Interest: {money(compound.interest)}</div></div>
            <div className="p-4 rounded-xl bg-[var(--cv-surface-muted)]"><div className="font-sans text-xs text-[var(--cv-text-subtle)]">Simple Interest Total</div><div className="text-xl font-semibold mt-1">{money(compound.simpleTotal)}</div><div className="text-xs text-[var(--cv-text-subtle)] mt-0.5">Interest: {money(compound.simpleInt)}</div></div>
          </div>
        </div>
      )}

      {tab === 'sip' && (
        <div className="cv-surface rounded-2xl p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label>Monthly Contribution<input type="number" value={monthly} onChange={(e) => setMonthly(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>Expected Return (%/yr)<input type="number" step="0.5" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>Duration (Years)<input type="number" value={years} onChange={(e) => setYears(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-sm">
            <div className="p-4 rounded-xl bg-[var(--cv-surface-muted)]"><div className="font-sans text-xs text-[var(--cv-text-subtle)]">Invested</div><div className="text-xl font-semibold mt-1">{money(sip.invested)}</div></div>
            <div className="p-4 rounded-xl bg-[var(--cv-surface-muted)]"><div className="font-sans text-xs text-[var(--cv-text-subtle)]">Estimated Gain</div><div className="text-xl font-semibold text-emerald-600 mt-1">{money(sip.gain)}</div></div>
            <div className="p-4 rounded-xl bg-[var(--cv-surface-muted)]"><div className="font-sans text-xs text-[var(--cv-text-subtle)]">Estimated Value</div><div className="text-xl font-semibold text-[var(--cv-accent)] mt-1">{money(sip.future)}</div></div>
          </div>
        </div>
      )}

      {tab === 'gst' && (
        <div className="cv-surface rounded-2xl p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <label>Base Amount<input type="number" value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>Tax / Discount (%)<input type="number" value={gstPct} onChange={(e) => setGstPct(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-sm">
            <div className="p-4 rounded-xl bg-[var(--cv-surface-muted)]"><div className="font-sans text-xs text-[var(--cv-text-subtle)]">With +{gstPct}% GST / Tax</div><div className="text-xl font-semibold mt-1">{money(principal * (1 + gstPct / 100))}</div><div className="text-xs text-[var(--cv-text-subtle)]">Tax: {money((principal * gstPct) / 100)}</div></div>
            <div className="p-4 rounded-xl bg-[var(--cv-surface-muted)]"><div className="font-sans text-xs text-[var(--cv-text-subtle)]">After {gstPct}% Discount</div><div className="text-xl font-semibold text-[var(--cv-accent)] mt-1">{money(principal * (1 - gstPct / 100))}</div><div className="text-xs text-[var(--cv-text-subtle)]">Saved: {money((principal * gstPct) / 100)}</div></div>
          </div>
        </div>
      )}

      {tab === 'cagr' && (
        <div className="cv-surface rounded-2xl p-5 space-y-4 text-xs">
          <div className="grid grid-cols-3 gap-3">
            <label>Initial Value<input type="number" value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>Final Value<input type="number" value={finalVal} onChange={(e) => setFinalVal(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>Years<input type="number" value={years} onChange={(e) => setYears(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
          </div>
          <div className="grid grid-cols-2 gap-3 font-mono text-sm">
            <div className="p-4 rounded-xl bg-[var(--cv-surface-muted)]"><div className="font-sans text-xs text-[var(--cv-text-subtle)]">CAGR</div><div className="text-2xl font-semibold text-[var(--cv-accent)] mt-1">{cagr.toFixed(2)}%</div></div>
            <div className="p-4 rounded-xl bg-[var(--cv-surface-muted)]"><div className="font-sans text-xs text-[var(--cv-text-subtle)]">Total ROI</div><div className="text-2xl font-semibold mt-1">{(((finalVal - principal) / Math.max(1, principal)) * 100).toFixed(2)}%</div></div>
          </div>
        </div>
      )}

      {tab === 'tip' && (
        <div className="cv-surface rounded-2xl p-5 space-y-4 text-xs max-w-xl">
          <div className="grid grid-cols-3 gap-3">
            <label>Bill Amount<input type="number" value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>Tip (%)<input type="number" value={tipPct} onChange={(e) => setTipPct(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
            <label>People<input type="number" min={1} value={people} onChange={(e) => setPeople(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
          </div>
          <div className="font-mono text-sm space-y-1">
            <div>Tip: <strong>{money((principal * tipPct) / 100)}</strong></div>
            <div>Total: <strong>{money(principal * (1 + tipPct / 100))}</strong></div>
            <div className="text-[var(--cv-accent)] text-lg font-semibold">Per Person: {money((principal * (1 + tipPct / 100)) / Math.max(1, people))}</div>
          </div>
        </div>
      )}

      <p className="text-[11px] text-[var(--cv-text-subtle)]">
        Notice: Financial projections and investment calculators provide mathematical estimates for planning purposes and are not guaranteed returns or financial advice.
      </p>
    </div>
  );
};
