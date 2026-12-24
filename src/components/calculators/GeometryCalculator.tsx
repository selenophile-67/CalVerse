import React, { useMemo, useState } from 'react';
import { formatNumber } from '../../core/mathEngine';

type ShapeId =
  | 'square' | 'rectangle' | 'circle' | 'triangle' | 'right-tri' | 'trapezium' | 'polygon'
  | 'cube' | 'cuboid' | 'sphere' | 'cylinder' | 'cone' | 'torus' | 'coord';

const SHAPES: { id: ShapeId; label: string; group: '2D' | '3D' | 'Coord' }[] = [
  { id: 'square', label: 'Square', group: '2D' },
  { id: 'rectangle', label: 'Rectangle', group: '2D' },
  { id: 'circle', label: 'Circle', group: '2D' },
  { id: 'triangle', label: 'Triangle (Heron)', group: '2D' },
  { id: 'right-tri', label: 'Right Triangle', group: '2D' },
  { id: 'trapezium', label: 'Trapezium', group: '2D' },
  { id: 'polygon', label: 'Regular Polygon', group: '2D' },
  { id: 'cube', label: 'Cube', group: '3D' },
  { id: 'cuboid', label: 'Cuboid', group: '3D' },
  { id: 'sphere', label: 'Sphere', group: '3D' },
  { id: 'cylinder', label: 'Cylinder', group: '3D' },
  { id: 'cone', label: 'Cone', group: '3D' },
  { id: 'torus', label: 'Torus', group: '3D' },
  { id: 'coord', label: 'Coordinate Line', group: 'Coord' },
];

export const GeometryCalculator: React.FC = () => {
  const [shape, setShape] = useState<ShapeId>('circle');
  const [a, setA] = useState(5);
  const [b, setB] = useState(8);
  const [c, setC] = useState(6);
  const [d, setD] = useState(4);

  const info = useMemo(() => {
    switch (shape) {
      case 'square':
        return { fields: [['Side (s)', a, setA]], metrics: [['Area', a * a], ['Perimeter', 4 * a], ['Diagonal', a * Math.SQRT2]], formula: 'A = s², P = 4s, d = s√2' };
      case 'rectangle':
        return { fields: [['Length (l)', a, setA], ['Width (w)', b, setB]], metrics: [['Area', a * b], ['Perimeter', 2 * (a + b)], ['Diagonal', Math.hypot(a, b)]], formula: 'A = l·w, P = 2(l+w)' };
      case 'circle':
        return { fields: [['Radius (r)', a, setA]], metrics: [['Area', Math.PI * a * a], ['Circumference', 2 * Math.PI * a], ['Diameter', 2 * a]], formula: 'A = πr², C = 2πr' };
      case 'triangle': {
        const s = (a + b + c) / 2;
        const area = s > a && s > b && s > c ? Math.sqrt(s * (s - a) * (s - b) * (s - c)) : 0;
        return { fields: [['Side a', a, setA], ['Side b', b, setB], ['Side c', c, setC]], metrics: [['Area', area], ['Perimeter', a + b + c], ['Semi-perimeter', s]], formula: 'A = √(s(s−a)(s−b)(s−c))' };
      }
      case 'right-tri':
        return { fields: [['Base (a)', a, setA], ['Height (b)', b, setB]], metrics: [['Hypotenuse (c)', Math.hypot(a, b)], ['Area', 0.5 * a * b], ['Perimeter', a + b + Math.hypot(a, b)]], formula: 'c = √(a²+b²), A = ½ab' };
      case 'trapezium':
        return { fields: [['Top base (a)', a, setA], ['Bottom base (b)', b, setB], ['Height (h)', c, setC]], metrics: [['Area', ((a + b) / 2) * c]], formula: 'A = ½(a+b)h' };
      case 'polygon': {
        const n = Math.max(3, Math.round(b));
        const area = (n * a * a) / (4 * Math.tan(Math.PI / n));
        return { fields: [['Side length', a, setA], ['Sides (n ≥ 3)', b, setB]], metrics: [['Area', area], ['Perimeter', n * a], ['Interior Angle', `${((n - 2) * 180 / n).toFixed(2)}°`]], formula: 'A = (n·s²) / (4·tan(π/n))' };
      }
      case 'cube':
        return { fields: [['Edge (a)', a, setA]], metrics: [['Volume', a ** 3], ['Total Surface Area', 6 * a * a], ['Space Diagonal', a * Math.sqrt(3)]], formula: 'V = a³, TSA = 6a²' };
      case 'cuboid':
        return { fields: [['Length', a, setA], ['Width', b, setB], ['Height', c, setC]], metrics: [['Volume', a * b * c], ['Total Surface Area', 2 * (a * b + b * c + c * a)], ['Diagonal', Math.hypot(a, b, c)]], formula: 'V = lwh, TSA = 2(lw+wh+hl)' };
      case 'sphere':
        return { fields: [['Radius (r)', a, setA]], metrics: [['Volume', (4 / 3) * Math.PI * a ** 3], ['Surface Area', 4 * Math.PI * a * a], ['Diameter', 2 * a]], formula: 'V = ⁴⁄₃πr³, SA = 4πr²' };
      case 'cylinder':
        return { fields: [['Radius (r)', a, setA], ['Height (h)', b, setB]], metrics: [['Volume', Math.PI * a * a * b], ['Curved SA', 2 * Math.PI * a * b], ['Total SA', 2 * Math.PI * a * (a + b)]], formula: 'V = πr²h, TSA = 2πr(r+h)' };
      case 'cone': {
        const slant = Math.hypot(a, b);
        return { fields: [['Radius (r)', a, setA], ['Height (h)', b, setB]], metrics: [['Volume', (1 / 3) * Math.PI * a * a * b], ['Slant Height', slant], ['Total SA', Math.PI * a * (a + slant)]], formula: 'V = ⅓πr²h, l = √(r²+h²)' };
      }
      case 'torus':
        return { fields: [['Major R', b, setB], ['Minor r', a, setA]], metrics: [['Volume', 2 * Math.PI * Math.PI * b * a * a], ['Surface Area', 4 * Math.PI * Math.PI * b * a]], formula: 'V = 2π²Rr², SA = 4π²Rr' };
      case 'coord': {
        const dist = Math.hypot(c - a, d - b);
        const mid = `(${((a + c) / 2).toFixed(2)}, ${((b + d) / 2).toFixed(2)})`;
        const slope = c === a ? 'Undefined' : ((d - b) / (c - a)).toFixed(4);
        return { fields: [['x₁', a, setA], ['y₁', b, setB], ['x₂', c, setC], ['y₂', d, setD]], metrics: [['Distance', dist], ['Midpoint', mid], ['Slope (m)', slope]], formula: 'd = √((x₂−x₁)² + (y₂−y₁)²)' };
      }
    }
  }, [shape, a, b, c, d]);

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="cv-surface rounded-2xl p-4 space-y-3 h-fit">
        <h3 className="text-sm font-semibold text-[var(--cv-text)]">Shapes & Tools</h3>
        <div className="grid grid-cols-2 gap-1.5">
          {SHAPES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setShape(s.id)}
              className={`px-2.5 py-2 rounded-lg text-xs text-left border transition-colors ${
                shape === s.id
                  ? 'bg-[var(--cv-accent)] text-[var(--cv-accent-text)] border-transparent font-semibold'
                  : 'cv-key'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-2 space-y-4">
        <div className="cv-surface rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-[var(--cv-text)]">
              {SHAPES.find((s) => s.id === shape)?.label}
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              {info.fields.map(([label, val, setter]) => (
                <label key={label as string} className="space-y-1">
                  <span className="text-[var(--cv-text-subtle)]">{label as string}</span>
                  <input
                    type="number"
                    step="0.5"
                    value={val as number}
                    onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                    className="cv-input w-full rounded-lg px-3 py-2 font-mono"
                  />
                </label>
              ))}
            </div>
            <div className="text-xs font-mono text-[var(--cv-text-muted)] pt-1">Formula: {info.formula}</div>
          </div>

          <svg viewBox="0 0 200 160" className="w-full h-40 rounded-xl bg-[var(--cv-surface-muted)] border border-[var(--cv-border)]">
            {shape === 'circle' && (<><circle cx="100" cy="80" r="52" fill="#0284c7" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2.5" /><line x1="100" y1="80" x2="152" y2="80" stroke="#dc2626" strokeWidth="2" /><text x="126" y="74" fontSize="10" fill="#dc2626" textAnchor="middle">r={a}</text></>)}
            {(shape === 'square' || shape === 'cube') && (<><rect x="60" y="38" width="80" height="80" fill="#0284c7" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2.5" />{shape === 'cube' && <path d="M60 38 L85 18 L165 18 L140 38 M165 18 L165 98 L140 118" fill="none" stroke="#0284c7" strokeWidth="2" strokeDasharray="3 2" />}<text x="100" y="136" fontSize="10" fill="currentColor" textAnchor="middle">s={a}</text></>)}
            {(shape === 'rectangle' || shape === 'cuboid') && (<><rect x="40" y="45" width="120" height="70" fill="#0284c7" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2.5" /><text x="100" y="132" fontSize="10" fill="currentColor" textAnchor="middle">l={a}</text><text x="26" y="84" fontSize="10" fill="currentColor" textAnchor="middle">w={b}</text></>)}
            {(shape === 'triangle' || shape === 'right-tri') && (<><polygon points="45,125 155,125 45,35" fill="#0284c7" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2.5" /><text x="100" y="142" fontSize="10" fill="currentColor" textAnchor="middle">a={a}</text><text x="32" y="85" fontSize="10" fill="currentColor" textAnchor="middle">b={b}</text></>)}
            {shape === 'trapezium' && (<polygon points="60,40 140,40 165,120 35,120" fill="#0284c7" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2.5" />)}
            {shape === 'polygon' && (<polygon points="100,25 148,55 148,108 100,136 52,108 52,55" fill="#0284c7" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2.5" />)}
            {shape === 'sphere' && (<><circle cx="100" cy="80" r="52" fill="#0284c7" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2.5" /><ellipse cx="100" cy="80" rx="52" ry="16" fill="none" stroke="#0284c7" strokeDasharray="4 3" /></>)}
            {shape === 'cylinder' && (<><ellipse cx="100" cy="40" rx="46" ry="14" fill="#0284c7" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2" /><path d="M54 40 V120 A46 14 0 0 0 146 120 V40" fill="#0284c7" fillOpacity="0.12" stroke="#0284c7" strokeWidth="2" /></>)}
            {shape === 'cone' && (<><path d="M100 22 L54 122 A46 14 0 0 0 146 122 Z" fill="#0284c7" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2" /><ellipse cx="100" cy="122" rx="46" ry="12" fill="none" stroke="#0284c7" strokeDasharray="4 3" /></>)}
            {shape === 'torus' && (<><ellipse cx="100" cy="80" rx="64" ry="34" fill="#0284c7" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2.5" /><ellipse cx="100" cy="80" rx="26" ry="12" fill="var(--cv-surface-muted)" stroke="#0284c7" strokeWidth="2" /></>)}
            {shape === 'coord' && (<><line x1="20" y1="80" x2="180" y2="80" stroke="currentColor" strokeOpacity="0.25" /><line x1="100" y1="15" x2="100" y2="145" stroke="currentColor" strokeOpacity="0.25" /><line x1="55" y1="115" x2="148" y2="45" stroke="#0284c7" strokeWidth="2.5" /><circle cx="55" cy="115" r="4" fill="#0284c7" /><circle cx="148" cy="45" r="4" fill="#dc2626" /></>)}
          </svg>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {info.metrics.map(([k, v]) => (
            <div key={k as string} className="cv-surface rounded-xl p-4">
              <div className="text-xs text-[var(--cv-text-subtle)]">{k as string}</div>
              <div className="font-mono text-xl font-semibold text-[var(--cv-text)] mt-1 tabular-nums">
                {typeof v === 'number' ? formatNumber(v, 6) : v}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
