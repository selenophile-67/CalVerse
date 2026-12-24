import React, { useState } from 'react';
import { formatNumber } from '../../core/mathEngine';

const BAND_COLORS = [
  { name: 'Black', val: 0, mult: 1, hex: '#111827' },
  { name: 'Brown', val: 1, mult: 10, hex: '#78350f' },
  { name: 'Red', val: 2, mult: 100, hex: '#dc2626' },
  { name: 'Orange', val: 3, mult: 1000, hex: '#ea580c' },
  { name: 'Yellow', val: 4, mult: 10000, hex: '#eab308' },
  { name: 'Green', val: 5, mult: 100000, hex: '#16a34a' },
  { name: 'Blue', val: 6, mult: 1000000, hex: '#2563eb' },
  { name: 'Violet', val: 7, mult: 10000000, hex: '#7c3aed' },
  { name: 'Gray', val: 8, mult: 1, hex: '#64748b' },
  { name: 'White', val: 9, mult: 1, hex: '#f8fafc' },
];

export const EngineeringCalculator: React.FC = () => {
  const [tab, setTab] = useState<'elec' | 'mech' | 'thermo' | 'optics' | 'chem'>('elec');
  const [I, setI] = useState(2);
  const [R, setR] = useState(10);
  const [r1, setR1] = useState(100);
  const [r2, setR2] = useState(220);
  const [b1, setB1] = useState(1);
  const [b2, setB2] = useState(0);
  const [bm, setBm] = useState(2);

  // Mechanics
  const [mass, setMass] = useState(10);
  const [vel, setVel] = useState(5);
  const [accel, setAccel] = useState(9.81);
  const [height, setHeight] = useState(4);

  // Thermo
  const [nMol, setNMol] = useState(1);
  const [tempK, setTempK] = useState(298.15);
  const [volL, setVolL] = useState(22.4);

  // Optics
  const [u, setU] = useState(-30);
  const [f, setF] = useState(10);
  const [freq, setFreq] = useState(5e14);

  // Chem
  const [hConc, setHConc] = useState(0.001);
  const [c1, setC1] = useState(2);
  const [v1, setV1] = useState(0.5);
  const [c2, setC2] = useState(0.5);

  const resVal = (b1 * 10 + b2) * BAND_COLORS[bm].mult;
  const vImg = u === f || u === 0 ? NaN : 1 / (1 / f + 1 / u);
  const pH = hConc > 0 ? -Math.log10(hConc) : NaN;

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[var(--cv-surface-muted)] w-fit">
        {[
          ['elec', 'Electrical'], ['mech', 'Mechanics'], ['thermo', 'Thermodynamics'], ['optics', 'Optics & Waves'], ['chem', 'Chemistry'],
        ].map(([id, lbl]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as typeof tab)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md ${
              tab === id ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-xs' : 'text-[var(--cv-text-muted)]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {tab === 'elec' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="cv-surface rounded-2xl p-5 space-y-3 text-xs">
            <h3 className="text-sm font-semibold">Ohm’s Law & Power</h3>
            <div className="grid grid-cols-2 gap-2">
              <label>Current I (A)<input type="number" value={I} onChange={(e) => setI(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
              <label>Resistance R (Ω)<input type="number" value={R} onChange={(e) => setR(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
            </div>
            <div className="font-mono text-sm space-y-1">
              <div>V = I·R = <strong className="text-[var(--cv-accent)]">{formatNumber(I * R, 6)} V</strong></div>
              <div>P = I²·R = <strong>{formatNumber(I * I * R, 6)} W</strong></div>
            </div>
            <div className="pt-3 border-t border-[var(--cv-border)] space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <label>R₁ (Ω)<input type="number" value={r1} onChange={(e) => setR1(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1 font-mono" /></label>
                <label>R₂ (Ω)<input type="number" value={r2} onChange={(e) => setR2(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1 font-mono" /></label>
              </div>
              <div className="font-mono text-xs">
                Series: <strong>{r1 + r2} Ω</strong> · Parallel: <strong>{r1 + r2 > 0 ? formatNumber((r1 * r2) / (r1 + r2), 4) : 0} Ω</strong>
              </div>
            </div>
          </div>

          <div className="cv-surface rounded-2xl p-5 space-y-3 text-xs">
            <h3 className="text-sm font-semibold">4-Band Resistor Color Code</h3>
            <div className="flex items-center justify-center py-4">
              <div className="h-12 w-56 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-evenly px-6">
                <div className="w-3.5 h-full" style={{ background: BAND_COLORS[b1].hex }} />
                <div className="w-3.5 h-full" style={{ background: BAND_COLORS[b2].hex }} />
                <div className="w-3.5 h-full" style={{ background: BAND_COLORS[bm].hex }} />
                <div className="w-3.5 h-full bg-amber-500" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <select value={b1} onChange={(e) => setB1(Number(e.target.value))} className="cv-input rounded px-2 py-1">{BAND_COLORS.map((c, i) => <option key={c.name} value={i}>{c.name} ({c.val})</option>)}</select>
              <select value={b2} onChange={(e) => setB2(Number(e.target.value))} className="cv-input rounded px-2 py-1">{BAND_COLORS.map((c, i) => <option key={c.name} value={i}>{c.name} ({c.val})</option>)}</select>
              <select value={bm} onChange={(e) => setBm(Number(e.target.value))} className="cv-input rounded px-2 py-1">{BAND_COLORS.slice(0, 8).map((c, i) => <option key={c.name} value={i}>×{c.mult}</option>)}</select>
            </div>
            <div className="text-center font-mono text-lg font-semibold text-[var(--cv-accent)]">
              {resVal >= 1e6 ? `${resVal / 1e6} MΩ` : resVal >= 1e3 ? `${resVal / 1e3} kΩ` : `${resVal} Ω`} ±5%
            </div>
          </div>
        </div>
      )}

      {tab === 'mech' && (
        <div className="cv-surface rounded-2xl p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label>Mass m (kg)<input type="number" value={mass} onChange={(e) => setMass(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
            <label>Velocity v (m/s)<input type="number" value={vel} onChange={(e) => setVel(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
            <label>Accel a (m/s²)<input type="number" value={accel} onChange={(e) => setAccel(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
            <label>Height h (m)<input type="number" value={height} onChange={(e) => setHeight(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-sm">
            <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]"><div className="font-sans text-[11px] text-[var(--cv-text-subtle)]">Force (F = ma)</div><div className="font-semibold">{formatNumber(mass * accel, 5)} N</div></div>
            <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]"><div className="font-sans text-[11px] text-[var(--cv-text-subtle)]">Momentum (p = mv)</div><div className="font-semibold">{formatNumber(mass * vel, 5)} kg·m/s</div></div>
            <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]"><div className="font-sans text-[11px] text-[var(--cv-text-subtle)]">Kinetic E (½mv²)</div><div className="font-semibold text-[var(--cv-accent)]">{formatNumber(0.5 * mass * vel * vel, 5)} J</div></div>
            <div className="p-3 rounded-xl bg-[var(--cv-surface-muted)]"><div className="font-sans text-[11px] text-[var(--cv-text-subtle)]">Potential E (mgh)</div><div className="font-semibold">{formatNumber(mass * 9.80665 * height, 5)} J</div></div>
          </div>
        </div>
      )}

      {tab === 'thermo' && (
        <div className="cv-surface rounded-2xl p-5 space-y-4 text-xs">
          <h3 className="text-sm font-semibold">Ideal Gas Law (PV = nRT)</h3>
          <div className="grid grid-cols-3 gap-3">
            <label>Moles n<input type="number" value={nMol} onChange={(e) => setNMol(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
            <label>Temp T (K)<input type="number" value={tempK} onChange={(e) => setTempK(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
            <label>Volume V (L)<input type="number" value={volL} onChange={(e) => setVolL(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
          </div>
          <div className="font-mono text-base font-semibold text-[var(--cv-accent)]">
            Pressure P = {volL > 0 ? formatNumber((nMol * 8.31446 * tempK) / (volL / 1000) / 1000, 5) : '∞'} kPa
          </div>
        </div>
      )}

      {tab === 'optics' && (
        <div className="cv-surface rounded-2xl p-5 space-y-4 text-xs">
          <div className="grid grid-cols-3 gap-3">
            <label>Object dist u (cm)<input type="number" value={u} onChange={(e) => setU(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
            <label>Focal length f (cm)<input type="number" value={f} onChange={(e) => setF(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
            <label>Frequency ν (Hz)<input type="number" value={freq} onChange={(e) => setFreq(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
          </div>
          <div className="font-mono text-sm space-y-1">
            <div>Image distance v (1/f = 1/v − 1/u) = <strong>{Number.isFinite(vImg) ? `${formatNumber(vImg, 5)} cm` : 'At infinity'}</strong></div>
            <div>Wavelength λ = c/ν = <strong className="text-[var(--cv-accent)]">{freq > 0 ? `${formatNumber((299792458 / freq) * 1e9, 4)} nm` : '—'}</strong></div>
          </div>
        </div>
      )}

      {tab === 'chem' && (
        <div className="cv-surface rounded-2xl p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label>[H⁺] conc (mol/L)<input type="number" step="0.0001" value={hConc} onChange={(e) => setHConc(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
            <label>C₁ (M)<input type="number" value={c1} onChange={(e) => setC1(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
            <label>V₁ (L)<input type="number" value={v1} onChange={(e) => setV1(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
            <label>C₂ (M)<input type="number" value={c2} onChange={(e) => setC2(Number(e.target.value))} className="cv-input w-full rounded px-2 py-1.5 font-mono" /></label>
          </div>
          <div className="font-mono text-sm space-y-1">
            <div>pH = <strong className="text-[var(--cv-accent)]">{Number.isFinite(pH) ? pH.toFixed(3) : '—'}</strong> · pOH = <strong>{Number.isFinite(pH) ? (14 - pH).toFixed(3) : '—'}</strong></div>
            <div>Dilution (C₁V₁ = C₂V₂) → V₂ = <strong>{c2 > 0 ? formatNumber((c1 * v1) / c2, 4) : '—'} L</strong></div>
          </div>
        </div>
      )}
    </div>
  );
};
