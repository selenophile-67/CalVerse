import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Copy, RefreshCw } from 'lucide-react';
import { UNIT_CATEGORIES } from '../../data/units';
import { formatNumber } from '../../core/mathEngine';
import { useCalc } from '../../context/CalcContext';
import { storage } from '../../storage/db';
import { copyToClipboard } from '../../utils/export';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'SGD'];

export const UnitConverter: React.FC = () => {
  const { notify, addHistory } = useCalc();
  const [catId, setCatId] = useState<string>('temperature');
  const [amount, setAmount] = useState('0');
  const [fromId, setFromId] = useState('c');
  const [toId, setToId] = useState('f');

  // Currency manual/cached state (never fabricate live rates)
  const [curCache, setCurCache] = useState(() => storage.getCurrencyCache());
  const [curFrom, setCurFrom] = useState('USD');
  const [curTo, setCurTo] = useState('EUR');
  const [manualRate, setManualRate] = useState('0.92');
  const [fetching, setFetching] = useState(false);
  const [fetchError, setFetchError] = useState('');

  const cat = UNIT_CATEGORIES.find((c) => c.id === catId) ?? UNIT_CATEGORIES[0];

  const handleCatChange = (id: string) => {
    setCatId(id);
    if (id !== 'currency') {
      const next = UNIT_CATEGORIES.find((c) => c.id === id) ?? UNIT_CATEGORIES[0];
      setFromId(next.units[0].id);
      setToId(next.units[1]?.id ?? next.units[0].id);
      if (id === 'temperature') setAmount('0');
      else setAmount('1');
    }
  };

  const numVal = Number(amount);
  const fromUnit = cat.units.find((u) => u.id === fromId) ?? cat.units[0];
  const toUnit = cat.units.find((u) => u.id === toId) ?? cat.units[1] ?? cat.units[0];

  const converted = useMemo(() => {
    if (!Number.isFinite(numVal)) return NaN;
    return toUnit.fromBase(fromUnit.toBase(numVal));
  }, [numVal, fromUnit, toUnit]);

  const allTargets = useMemo(() => {
    if (!Number.isFinite(numVal)) return [];
    const base = fromUnit.toBase(numVal);
    return cat.units.map((u) => ({ unit: u, val: u.fromBase(base) }));
  }, [numVal, fromUnit, cat]);

  const fetchLiveRates = async () => {
    setFetching(true);
    setFetchError('');
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/USD');
      if (!res.ok) throw new Error('Exchange-rate API unavailable');
      const data = await res.json();
      if (!data?.rates) throw new Error('Invalid API response');
      const cache = {
        base: 'USD',
        rates: data.rates as Record<string, number>,
        updatedAt: data.time_last_update_utc || new Date().toISOString(),
        source: 'open.er-api.com',
      };
      setCurCache(cache);
      storage.saveCurrencyCache(cache);
      notify('Updated exchange rates', 'success');
    } catch {
      setFetchError('Offline or blocked. Enter a manual exchange rate below.');
    } finally {
      setFetching(false);
    }
  };

  const currencyResult = useMemo(() => {
    if (!Number.isFinite(numVal)) return NaN;
    if (curCache && curCache.rates[curFrom] && curCache.rates[curTo]) {
      return (numVal / curCache.rates[curFrom]) * curCache.rates[curTo];
    }
    const r = Number(manualRate);
    return Number.isFinite(r) ? numVal * r : NaN;
  }, [numVal, curCache, curFrom, curTo, manualRate]);

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => handleCatChange('currency')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
            catId === 'currency' ? 'bg-[var(--cv-accent)] text-[var(--cv-accent-text)] border-transparent' : 'cv-key'
          }`}
        >
          Currency
        </button>
        {UNIT_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => handleCatChange(c.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              catId === c.id ? 'bg-[var(--cv-accent)] text-[var(--cv-accent-text)] border-transparent' : 'cv-key'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {catId === 'currency' ? (
        <div className="cv-surface rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[var(--cv-text)]">Currency Converter</h2>
              <p className="text-xs text-[var(--cv-text-subtle)]">
                {curCache
                  ? `Cached rates from ${curCache.source} · ${curCache.updatedAt}`
                  : 'No cached rates yet. Fetch live rates or enter a manual rate.'}
              </p>
            </div>
            <button
              type="button"
              onClick={fetchLiveRates}
              disabled={fetching}
              className="cv-key px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${fetching ? 'animate-spin' : ''}`} />
              {fetching ? 'Fetching...' : 'Fetch Live Rates'}
            </button>
          </div>
          {fetchError && <p className="text-xs text-amber-600 dark:text-amber-400">{fetchError}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label>Amount<input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="cv-input w-full rounded-lg px-3 py-2 font-mono text-base" /></label>
            <label>From<select value={curFrom} onChange={(e) => setCurFrom(e.target.value)} className="cv-input w-full rounded-lg px-3 py-2 font-mono">{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></label>
            <label>To<select value={curTo} onChange={(e) => setCurTo(e.target.value)} className="cv-input w-full rounded-lg px-3 py-2 font-mono">{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></label>
          </div>

          {!curCache && (
            <label className="block max-w-xs text-xs space-y-1">
              <span>Manual rate (1 {curFrom} = ? {curTo})</span>
              <input type="number" step="0.0001" value={manualRate} onChange={(e) => setManualRate(e.target.value)} className="cv-input w-full rounded-lg px-3 py-2 font-mono" />
            </label>
          )}

          <div className="p-4 rounded-xl bg-[var(--cv-surface-muted)] flex items-baseline justify-between">
            <span className="text-xs text-[var(--cv-text-subtle)]">{curCache ? 'Converted (cached live rate)' : 'Converted (manual rate)'}</span>
            <span className="font-mono text-2xl font-semibold text-[var(--cv-accent)] tabular-nums">
              {Number.isFinite(currencyResult) ? `${currencyResult.toFixed(4)} ${curTo}` : '—'}
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="cv-surface rounded-2xl p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto_1fr] gap-3 items-end text-xs">
              <label className="space-y-1">
                <span>Value</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="cv-input w-full rounded-xl px-3 py-2.5 font-mono text-lg font-semibold"
                />
              </label>
              <label className="space-y-1">
                <span>From</span>
                <select value={fromId} onChange={(e) => setFromId(e.target.value)} className="cv-input w-full rounded-xl px-3 py-2.5 font-mono">
                  {cat.units.map((u) => <option key={u.id} value={u.id}>{u.label} ({u.symbol})</option>)}
                </select>
              </label>
              <button
                type="button"
                onClick={() => { setFromId(toId); setToId(fromId); }}
                className="cv-key p-2.5 rounded-xl flex items-center justify-center"
                title="Swap units"
                aria-label="Swap units"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
              <label className="space-y-1">
                <span>To</span>
                <select value={toId} onChange={(e) => setToId(e.target.value)} className="cv-input w-full rounded-xl px-3 py-2.5 font-mono">
                  {cat.units.map((u) => <option key={u.id} value={u.id}>{u.label} ({u.symbol})</option>)}
                </select>
              </label>
            </div>

            <div className="pt-4 border-t border-[var(--cv-border)] flex items-center justify-between gap-3">
              <div>
                <div className="text-xs text-[var(--cv-text-subtle)]">
                  {amount} {fromUnit.symbol} equals
                </div>
                <div className="font-mono text-3xl font-semibold text-[var(--cv-accent)] tabular-nums mt-0.5">
                  {Number.isFinite(converted) ? `${formatNumber(converted, 10)} ${toUnit.symbol}` : '—'}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    if (Number.isFinite(converted)) {
                      await copyToClipboard(formatNumber(converted, 10));
                      notify('Copied converted value', 'success');
                    }
                  }}
                  className="cv-key p-2 rounded-lg"
                  aria-label="Copy converted value"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (Number.isFinite(converted)) {
                      addHistory('converter', `${amount} ${fromUnit.symbol} → ${toUnit.symbol}`, `${formatNumber(converted, 8)} ${toUnit.symbol}`);
                    }
                  }}
                  className="cv-key-primary px-3 py-2 rounded-lg text-xs font-semibold"
                >
                  Save
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {allTargets.map(({ unit, val }) => (
              <div key={unit.id} className="cv-surface rounded-xl p-3">
                <div className="text-[11px] text-[var(--cv-text-subtle)] truncate">{unit.label}</div>
                <div className="font-mono text-sm font-semibold text-[var(--cv-text)] mt-0.5 tabular-nums truncate">
                  {formatNumber(val, 8)} {unit.symbol}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
