import React, { useEffect, useMemo, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

export const DateTimeCalculator: React.FC = () => {
  const today = new Date().toISOString().slice(0, 10);
  const [birthDate, setBirthDate] = useState('2000-05-15');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 45);
    return d.toISOString().slice(0, 10);
  });
  const [addDays, setAddDays] = useState(30);
  const [unixInput, setUnixInput] = useState(() => Math.floor(Date.now() / 1000).toString());

  // Stopwatch & Pomodoro
  const [swMs, setSwMs] = useState(0);
  const [swRunning, setSwRunning] = useState(false);
  const [pomoSec, setPomoSec] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);

  useEffect(() => {
    if (!swRunning) return;
    const t = setInterval(() => setSwMs((m) => m + 100), 100);
    return () => clearInterval(t);
  }, [swRunning]);

  useEffect(() => {
    if (!pomoRunning) return;
    const t = setInterval(() => setPomoSec((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [pomoRunning]);

  const age = useMemo(() => {
    const b = new Date(birthDate + 'T00:00:00');
    const now = new Date();
    if (isNaN(b.getTime())) return null;
    let y = now.getFullYear() - b.getFullYear();
    let m = now.getMonth() - b.getMonth();
    let d = now.getDate() - b.getDate();
    if (d < 0) {
      m--;
      d += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    }
    if (m < 0) { y--; m += 12; }
    return { y, m, d };
  }, [birthDate]);

  const diff = useMemo(() => {
    const d1 = new Date(startDate + 'T00:00:00');
    const d2 = new Date(endDate + 'T00:00:00');
    if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return null;
    const days = Math.round((d2.getTime() - d1.getTime()) / 86400000);
    const lo = d1 < d2 ? new Date(d1) : new Date(d2);
    const hi = d1 < d2 ? new Date(d2) : new Date(d1);
    let working = 0;
    const cur = new Date(lo);
    let guard = 0;
    while (cur < hi && guard++ < 50000) {
      const dow = cur.getDay();
      if (dow !== 0 && dow !== 6) working++;
      cur.setDate(cur.getDate() + 1);
    }
    const added = new Date(d1);
    added.setDate(added.getDate() + addDays);
    const year = d1.getFullYear();
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    const dowName = d1.toLocaleDateString(undefined, { weekday: 'long' });
    return { days, working, addedStr: added.toISOString().slice(0, 10), isLeap, dowName, year };
  }, [startDate, endDate, addDays]);

  const unixDate = useMemo(() => {
    const n = Number(unixInput);
    if (!Number.isFinite(n)) return 'Invalid timestamp';
    return new Date(n * 1000).toUTCString();
  }, [unixInput]);

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="cv-surface rounded-2xl p-5 space-y-3 text-xs">
        <h3 className="text-sm font-semibold text-[var(--cv-text)]">Age Calculator</h3>
        <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="cv-input w-full rounded-lg px-3 py-2 font-mono" />
        {age && (
          <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)] font-mono text-base font-semibold text-[var(--cv-accent)]">
            {age.y} years, {age.m} months, {age.d} days
          </div>
        )}
      </div>

      <div className="cv-surface rounded-2xl p-5 space-y-3 text-xs">
        <h3 className="text-sm font-semibold text-[var(--cv-text)]">Date Difference & Working Days</h3>
        <div className="grid grid-cols-2 gap-2">
          <label>Start<input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="cv-input w-full rounded-lg px-2 py-1.5 font-mono" /></label>
          <label>End<input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="cv-input w-full rounded-lg px-2 py-1.5 font-mono" /></label>
        </div>
        {diff && (
          <div className="font-mono text-xs space-y-1 text-[var(--cv-text)]">
            <div>Difference: <strong>{diff.days} days</strong> ({diff.working} weekdays)</div>
            <div>{startDate} is a <strong>{diff.dowName}</strong> · {diff.year} leap year: <strong>{diff.isLeap ? 'Yes' : 'No'}</strong></div>
          </div>
        )}
        <div className="pt-2 border-t border-[var(--cv-border)] flex items-center gap-2">
          <span>Add days:</span>
          <input type="number" value={addDays} onChange={(e) => setAddDays(Number(e.target.value))} className="cv-input w-20 rounded px-2 py-1 font-mono" />
          <span className="font-mono font-semibold text-[var(--cv-accent)]">→ {diff?.addedStr}</span>
        </div>
      </div>

      <div className="cv-surface rounded-2xl p-5 space-y-3 text-xs">
        <h3 className="text-sm font-semibold text-[var(--cv-text)]">Unix Timestamp Converter</h3>
        <input value={unixInput} onChange={(e) => setUnixInput(e.target.value)} className="cv-input w-full rounded-lg px-3 py-2 font-mono" />
        <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)] font-mono text-xs">{unixDate}</div>
      </div>

      <div className="cv-surface rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-[var(--cv-text-subtle)]">Stopwatch</div>
            <div className="font-mono text-2xl font-semibold tabular-nums">
              {`${Math.floor(swMs / 60000).toString().padStart(2, '0')}:${Math.floor((swMs % 60000) / 1000).toString().padStart(2, '0')}.${Math.floor((swMs % 1000) / 100)}`}
            </div>
          </div>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => setSwRunning((r) => !r)} className="cv-key-primary p-2 rounded-lg" aria-label="Toggle stopwatch">{swRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}</button>
            <button type="button" onClick={() => { setSwRunning(false); setSwMs(0); }} className="cv-key p-2 rounded-lg" aria-label="Reset stopwatch"><RotateCcw className="w-4 h-4" /></button>
          </div>
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-[var(--cv-border)]">
          <div>
            <div className="text-xs text-[var(--cv-text-subtle)]">Pomodoro Timer</div>
            <div className="font-mono text-2xl font-semibold tabular-nums text-[var(--cv-accent)]">
              {`${Math.floor(pomoSec / 60).toString().padStart(2, '0')}:${(pomoSec % 60).toString().padStart(2, '0')}`}
            </div>
          </div>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => setPomoRunning((r) => !r)} className="cv-key-primary p-2 rounded-lg" aria-label="Toggle pomodoro">{pomoRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}</button>
            <button type="button" onClick={() => { setPomoRunning(false); setPomoSec(25 * 60); }} className="cv-key p-2 rounded-lg" aria-label="Reset pomodoro"><RotateCcw className="w-4 h-4" /></button>
          </div>
        </div>
      </div>
    </div>
  );
};
