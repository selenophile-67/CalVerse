import React, { useMemo, useState } from 'react';

export const HealthCalculator: React.FC = () => {
  const [age, setAge] = useState(25);
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(70);
  const [activity, setActivity] = useState(1.55);
  const [distKm, setDistKm] = useState(5);
  const [timeMin, setTimeMin] = useState(28);

  const metrics = useMemo(() => {
    const hM = Math.max(0.5, heightCm / 100);
    const bmi = weightKg / (hM * hM);
    const category =
      bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal weight' : bmi < 30 ? 'Overweight' : 'Obese';
    const bmr =
      sex === 'male'
        ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
        : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
    const tdee = bmr * activity;
    const idealMin = 18.5 * hM * hM;
    const idealMax = 24.9 * hM * hM;
    const maxHr = 220 - age;
    const waterL = weightKg * 0.033;
    const paceMinPerKm = distKm > 0 ? timeMin / distKm : 0;
    const speedKmh = timeMin > 0 ? (distKm / timeMin) * 60 : 0;
    return { bmi, category, bmr, tdee, idealMin, idealMax, maxHr, waterL, paceMinPerKm, speedKmh };
  }, [age, sex, heightCm, weightKg, activity, distKm, timeMin]);

  const isAdult = age >= 18;

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="cv-surface rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
        <label>Age (yrs)<input type="number" min={5} max={120} value={age} onChange={(e) => setAge(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
        <label>Sex
          <select value={sex} onChange={(e) => setSex(e.target.value as 'male' | 'female')} className="cv-input w-full rounded-lg px-3 py-2">
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </label>
        <label>Height (cm)<input type="number" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
        <label>Weight (kg)<input type="number" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" /></label>
        <label>Activity
          <select value={activity} onChange={(e) => setActivity(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2">
            <option value={1.2}>Sedentary</option>
            <option value={1.375}>Light</option>
            <option value={1.55}>Moderate</option>
            <option value={1.725}>Active</option>
          </select>
        </label>
      </div>

      {!isAdult && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300">
          Adult BMI/BMR formulas should not be used for children or teens under 18. Consult age-specific growth charts.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="cv-surface rounded-2xl p-4">
          <div className="text-xs text-[var(--cv-text-subtle)]">BMI (kg/m²)</div>
          <div className="font-mono text-3xl font-semibold text-[var(--cv-accent)] mt-1 tabular-nums">{isAdult ? metrics.bmi.toFixed(1) : '—'}</div>
          <div className="text-xs text-[var(--cv-text-muted)] mt-0.5">{isAdult ? `${metrics.category} · Ideal ${metrics.idealMin.toFixed(1)}–${metrics.idealMax.toFixed(1)} kg` : 'Adult only'}</div>
        </div>
        <div className="cv-surface rounded-2xl p-4">
          <div className="text-xs text-[var(--cv-text-subtle)]">BMR / Daily Calories (TDEE)</div>
          <div className="font-mono text-2xl font-semibold mt-1 tabular-nums">{isAdult ? `${Math.round(metrics.tdee)} kcal` : '—'}</div>
          <div className="text-xs text-[var(--cv-text-muted)] mt-0.5">{isAdult ? `BMR (Mifflin-St Jeor): ${Math.round(metrics.bmr)} kcal` : 'Adult only'}</div>
        </div>
        <div className="cv-surface rounded-2xl p-4">
          <div className="text-xs text-[var(--cv-text-subtle)]">Heart Rate & Hydration</div>
          <div className="font-mono text-lg font-semibold mt-1 tabular-nums">Zone 2: {Math.round(metrics.maxHr * 0.6)}–{Math.round(metrics.maxHr * 0.7)} bpm</div>
          <div className="text-xs text-[var(--cv-text-muted)] mt-0.5">Est. water intake: {metrics.waterL.toFixed(1)} L/day</div>
        </div>
      </div>

      <div className="cv-surface rounded-2xl p-5 space-y-3 text-xs">
        <h3 className="text-sm font-semibold">Running Speed & Pace Calculator</h3>
        <div className="flex flex-wrap gap-3 items-end">
          <label>Distance (km)<input type="number" step="0.5" value={distKm} onChange={(e) => setDistKm(Number(e.target.value))} className="cv-input w-24 rounded-lg px-2 py-1.5 font-mono" /></label>
          <label>Time (minutes)<input type="number" value={timeMin} onChange={(e) => setTimeMin(Number(e.target.value))} className="cv-input w-24 rounded-lg px-2 py-1.5 font-mono" /></label>
          <div className="font-mono text-sm">
            Pace: <strong>{Math.floor(metrics.paceMinPerKm)}:{Math.round((metrics.paceMinPerKm % 1) * 60).toString().padStart(2, '0')} /km</strong> · Speed: <strong className="text-[var(--cv-accent)]">{metrics.speedKmh.toFixed(2)} km/h</strong>
          </div>
        </div>
      </div>

      <p className="text-[11px] text-[var(--cv-text-subtle)]">
        Notice: Results are general wellness estimates derived from standard equations (BMI, Mifflin-St Jeor, 220−age) and are not medical diagnoses.
      </p>
    </div>
  );
};
