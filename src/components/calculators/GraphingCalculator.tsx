import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eye, EyeOff, Plus, Trash2, ZoomIn, ZoomOut, RotateCcw,
  Maximize2, Minimize2, Download, Play, Pause,
} from 'lucide-react';
import { compileFunction, formatNumber } from '../../core/mathEngine';
import { useCalc } from '../../context/CalcContext';
import { storage } from '../../storage/db';
import { downloadCanvasPNG, downloadCSV, downloadTextFile } from '../../utils/export';

interface GraphItem {
  id: string;
  expr: string;
  color: string;
  visible: boolean;
  kind: 'explicit' | 'polar' | 'inequality';
}

interface ParamSlider {
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
  playing?: boolean;
}

const PALETTE = ['#0284c7', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0d9488'];
const RESERVED = new Set([
  'x', 'y', 't', 'theta', 'pi', 'e', 'phi', 'sin', 'cos', 'tan', 'cot', 'sec', 'csc',
  'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'log', 'log10', 'ln', 'log2', 'sqrt',
  'cbrt', 'abs', 'exp', 'floor', 'ceil', 'round', 'sign', 'pow', 'mod', 'max', 'min',
]);

export const GraphingCalculator: React.FC = () => {
  const { settings, customFunctions, notify } = useCalc();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [graphs, setGraphs] = useState<GraphItem[]>(() =>
    storage.getSavedGraphs<GraphItem[]>([
      { id: 'g1', expr: 'a*x^2 + b*x + c', color: PALETTE[0], visible: true, kind: 'explicit' },
      { id: 'g2', expr: 'sin(x)*2', color: PALETTE[1], visible: true, kind: 'explicit' },
    ])
  );
  const [params, setParams] = useState<Record<string, ParamSlider>>({
    a: { name: 'a', value: 0.5, min: -5, max: 5, step: 0.1 },
    b: { name: 'b', value: -1, min: -10, max: 10, step: 0.1 },
    c: { name: 'c', value: -2, min: -10, max: 10, step: 0.1 },
  });

  const [xMin, setXMin] = useState(-10);
  const [xMax, setXMax] = useState(10);
  const [yMin, setYMin] = useState(-7);
  const [yMax, setYMax] = useState(7);
  const [showGrid, setShowGrid] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [hoverCoord, setHoverCoord] = useState<{ x: number; y: number } | null>(null);
  const [traceX, setTraceX] = useState(1);
  const [showTangent, setShowTangent] = useState(false);
  const [shadeIntegral, setShadeIntegral] = useState(false);
  const [intA, setIntA] = useState(-2);
  const [intB, setIntB] = useState(2);
  const [showTable, setShowTable] = useState(false);
  const dragRef = useRef<{ x: number; y: number; xMin: number; xMax: number; yMin: number; yMax: number } | null>(null);

  useEffect(() => {
    storage.saveSavedGraphs(graphs);
  }, [graphs]);

  // Auto-detect parameters (single letters not in reserved list)
  useEffect(() => {
    const found = new Set<string>();
    for (const g of graphs) {
      const cleaned = g.expr.replace(/^[ry]\s*[=<>]=?\s*/i, '');
      const matches = cleaned.match(/\b[a-zA-Z]\b/g) ?? [];
      for (const m of matches) {
        if (!RESERVED.has(m)) found.add(m);
      }
    }
    setParams((prev) => {
      const next: Record<string, ParamSlider> = { ...prev };
      let changed = false;
      for (const name of found) {
        if (!next[name]) {
          next[name] = { name, value: 1, min: -5, max: 5, step: 0.1 };
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [graphs]);

  // Parameter animation timer
  useEffect(() => {
    const playing = Object.values(params).filter((p) => p.playing);
    if (playing.length === 0) return;
    const timer = setInterval(() => {
      setParams((prev) => {
        const next = { ...prev };
        for (const p of playing) {
          let v = p.value + p.step;
          if (v > p.max) v = p.min;
          next[p.name] = { ...p, value: Number(v.toFixed(3)) };
        }
        return next;
      });
    }, 60);
    return () => clearInterval(timer);
  }, [params]);

  const paramValues = useMemo(() => {
    const map: Record<string, number> = {};
    Object.values(params).forEach((p) => { map[p.name] = p.value; });
    return map;
  }, [params]);

  const compiled = useMemo(() => {
    return graphs.map((g) => {
      const raw = g.expr.trim();
      const isPolar = g.kind === 'polar' || /^r\s*=/.test(raw);
      const ineqMatch = raw.match(/^y\s*(<=|>=|<|>)\s*(.+)$/);
      const body = isPolar
        ? raw.replace(/^r\s*=\s*/, '')
        : ineqMatch
        ? ineqMatch[2]
        : raw.replace(/^y\s*=\s*/, '');
      let fn: ((x: number, vars?: Record<string, number>) => number) | null = null;
      try {
        fn = compileFunction(body, isPolar ? 't' : 'x', {
          angleMode: 'RAD',
          customFunctions,
        });
      } catch {
        fn = null;
      }
      return { ...g, isPolar, ineqOp: ineqMatch?.[1] ?? null, fn };
    });
  }, [graphs, customFunctions]);

  // Numerical analysis for the first visible explicit graph
  const analysis = useMemo(() => {
    const target = compiled.find((g) => g.visible && !g.isPolar && g.fn);
    if (!target || !target.fn) return null;
    const fn = target.fn;
    const roots: number[] = [];
    const samples = 400;
    const dx = (xMax - xMin) / samples;
    let prevX = xMin;
    let prevY = fn(xMin, paramValues);
    for (let i = 1; i <= samples; i++) {
      const x = xMin + i * dx;
      const y = fn(x, paramValues);
      if (Number.isFinite(prevY) && Number.isFinite(y) && Math.abs(y - prevY) < (yMax - yMin) * 2) {
        if (prevY * y < 0) {
          // Bisection refine
          let lo = prevX, hi = x, vlo = prevY;
          for (let k = 0; k < 20; k++) {
            const mid = (lo + hi) / 2;
            const vm = fn(mid, paramValues);
            if (vlo * vm <= 0) hi = mid;
            else { lo = mid; vlo = vm; }
          }
          roots.push((lo + hi) / 2);
        }
      }
      prevX = x;
      prevY = y;
    }
    const yInt = fn(0, paramValues);
    const h = 1e-5;
    const slope = (fn(traceX + h, paramValues) - fn(traceX - h, paramValues)) / (2 * h);
    const traceY = fn(traceX, paramValues);

    // Definite integral (Simpson's rule)
    let integral = NaN;
    if (shadeIntegral && intB !== intA) {
      const n = 200;
      const step = (intB - intA) / n;
      let sum = fn(intA, paramValues) + fn(intB, paramValues);
      for (let i = 1; i < n; i++) {
        const val = fn(intA + i * step, paramValues);
        sum += (i % 2 === 0 ? 2 : 4) * (Number.isFinite(val) ? val : 0);
      }
      integral = (sum * step) / 3;
    }

    return {
      expr: target.expr,
      roots: roots.slice(0, 8),
      yInt: Number.isFinite(yInt) ? yInt : null,
      slope: Number.isFinite(slope) ? slope : null,
      traceY: Number.isFinite(traceY) ? traceY : null,
      integral: Number.isFinite(integral) ? integral : null,
    };
  }, [compiled, xMin, xMax, yMin, yMax, paramValues, traceX, shadeIntegral, intA, intB]);

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, rect.width);
    const h = Math.max(260, rect.height);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isDark = document.documentElement.classList.contains('dark');
    ctx.fillStyle = isDark ? '#0f172a' : '#ffffff';
    ctx.fillRect(0, 0, w, h);

    const toPxX = (x: number) => ((x - xMin) / (xMax - xMin)) * w;
    const toPxY = (y: number) => h - ((y - yMin) / (yMax - yMin)) * h;

    const niceStep = (range: number) => {
      const rough = range / 10;
      const pow10 = Math.pow(10, Math.floor(Math.log10(rough)));
      const frac = rough / pow10;
      if (frac <= 1) return pow10;
      if (frac <= 2) return 2 * pow10;
      if (frac <= 5) return 5 * pow10;
      return 10 * pow10;
    };

    const stepX = niceStep(xMax - xMin);
    const stepY = niceStep(yMax - yMin);

    // Grid
    if (showGrid) {
      ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.14)' : 'rgba(15,23,42,0.08)';
      ctx.lineWidth = 1;
      for (let x = Math.ceil(xMin / stepX) * stepX; x <= xMax; x += stepX) {
        const px = toPxX(x);
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, h);
        ctx.stroke();
      }
      for (let y = Math.ceil(yMin / stepY) * stepY; y <= yMax; y += stepY) {
        const py = toPxY(y);
        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(w, py);
        ctx.stroke();
      }
    }

    // Axes
    ctx.strokeStyle = isDark ? '#64748b' : '#334155';
    ctx.lineWidth = 1.5;
    if (xMin <= 0 && xMax >= 0) {
      const px = toPxX(0);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, h);
      ctx.stroke();
    }
    if (yMin <= 0 && yMax >= 0) {
      const py = toPxY(0);
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(w, py);
      ctx.stroke();
    }

    // Axis labels
    if (showLabels) {
      ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      const yAxisPos = Math.min(Math.max(toPxY(0) + 14, 14), h - 6);
      for (let x = Math.ceil(xMin / stepX) * stepX; x <= xMax; x += stepX) {
        if (Math.abs(x) < 1e-9) continue;
        ctx.fillText(Number(x.toFixed(2)).toString(), toPxX(x), yAxisPos);
      }
      ctx.textAlign = 'right';
      const xAxisPos = Math.min(Math.max(toPxX(0) - 6, 30), w - 6);
      for (let y = Math.ceil(yMin / stepY) * stepY; y <= yMax; y += stepY) {
        if (Math.abs(y) < 1e-9) continue;
        ctx.fillText(Number(y.toFixed(2)).toString(), xAxisPos, toPxY(y) + 4);
      }
    }

    // Definite Integral Shading on first visible explicit curve
    const firstExp = compiled.find((g) => g.visible && !g.isPolar && g.fn);
    if (shadeIntegral && firstExp?.fn) {
      const lo = Math.min(intA, intB);
      const hi = Math.max(intA, intB);
      ctx.beginPath();
      ctx.moveTo(toPxX(lo), toPxY(0));
      const n = 200;
      for (let i = 0; i <= n; i++) {
        const x = lo + (i / n) * (hi - lo);
        const y = firstExp.fn(x, paramValues);
        if (Number.isFinite(y)) ctx.lineTo(toPxX(x), toPxY(y));
      }
      ctx.lineTo(toPxX(hi), toPxY(0));
      ctx.closePath();
      ctx.fillStyle = 'rgba(2, 132, 199, 0.22)';
      ctx.fill();
    }

    // Curves
    for (const g of compiled) {
      if (!g.visible || !g.fn) continue;
      ctx.strokeStyle = g.color;
      ctx.lineWidth = 2.2;

      if (g.isPolar) {
        ctx.beginPath();
        let started = false;
        const steps = 600;
        for (let i = 0; i <= steps; i++) {
          const theta = (i / steps) * Math.PI * 4;
          const r = g.fn(theta, paramValues);
          if (!Number.isFinite(r) || Math.abs(r) > 1e4) {
            started = false;
            continue;
          }
          const px = toPxX(r * Math.cos(theta));
          const py = toPxY(r * Math.sin(theta));
          if (!started) { ctx.moveTo(px, py); started = true; }
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        continue;
      }

      // Inequality shading
      if (g.ineqOp) {
        ctx.fillStyle = `${g.color}26`;
        const isLess = g.ineqOp.startsWith('<');
        const colStep = 2;
        for (let px = 0; px < w; px += colStep) {
          const x = xMin + (px / w) * (xMax - xMin);
          const y = g.fn(x, paramValues);
          if (!Number.isFinite(y)) continue;
          const py = toPxY(y);
          if (isLess) ctx.fillRect(px, py, colStep, h - py);
          else ctx.fillRect(px, 0, colStep, py);
        }
      }

      ctx.beginPath();
      let started = false;
      let prevPy = 0;
      const samples = Math.min(1200, Math.round(w * 1.5));
      for (let i = 0; i <= samples; i++) {
        const x = xMin + (i / samples) * (xMax - xMin);
        const y = g.fn(x, paramValues);
        if (!Number.isFinite(y) || Math.abs(y) > 1e5) {
          started = false;
          continue;
        }
        const px = toPxX(x);
        const py = toPxY(y);
        // Break path across steep discontinuities/asymptotes
        if (started && Math.abs(py - prevPy) > h * 1.2) {
          started = false;
        }
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
        prevPy = py;
      }
      ctx.stroke();
    }

    // Roots & Tangent line on first visible explicit curve
    if (analysis && firstExp?.fn) {
      ctx.fillStyle = '#16a34a';
      for (const r of analysis.roots) {
        const px = toPxX(r);
        const py = toPxY(0);
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (showTangent && analysis.traceY !== null && analysis.slope !== null) {
        const px0 = toPxX(traceX);
        const py0 = toPxY(analysis.traceY);
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(toPxX(xMin), toPxY(analysis.traceY + analysis.slope * (xMin - traceX)));
        ctx.lineTo(toPxX(xMax), toPxY(analysis.traceY + analysis.slope * (xMax - traceX)));
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.arc(px0, py0, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, [compiled, xMin, xMax, yMin, yMax, showGrid, showLabels, paramValues, shadeIntegral, intA, intB, showTangent, traceX, analysis, settings.theme]);

  const zoom = (factor: number) => {
    const cx = (xMin + xMax) / 2;
    const cy = (yMin + yMax) / 2;
    const hx = ((xMax - xMin) / 2) * factor;
    const hy = ((yMax - yMin) / 2) * factor;
    setXMin(cx - hx);
    setXMax(cx + hx);
    setYMin(cy - hy);
    setYMax(cy + hy);
  };

  const resetView = () => {
    setXMin(-10); setXMax(10); setYMin(-7); setYMax(7);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    zoom(e.deltaY > 0 ? 1.15 : 0.87);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    dragRef.current = { x: e.clientX, y: e.clientY, xMin, xMax, yMin, yMax };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const mx = xMin + ((e.clientX - rect.left) / rect.width) * (xMax - xMin);
      const my = yMax - ((e.clientY - rect.top) / rect.height) * (yMax - yMin);
      setHoverCoord({ x: mx, y: my });
    }
    if (!dragRef.current || !rect) return;
    const dx = ((e.clientX - dragRef.current.x) / rect.width) * (dragRef.current.xMax - dragRef.current.xMin);
    const dy = ((e.clientY - dragRef.current.y) / rect.height) * (dragRef.current.yMax - dragRef.current.yMin);
    setXMin(dragRef.current.xMin - dx);
    setXMax(dragRef.current.xMax - dx);
    setYMin(dragRef.current.yMin + dy);
    setYMax(dragRef.current.yMax + dy);
  };

  const exportSVG = () => {
    const w = 800, h = 500;
    const toPxX = (x: number) => ((x - xMin) / (xMax - xMin)) * w;
    const toPxY = (y: number) => h - ((y - yMin) / (yMax - yMin)) * h;
    const paths = compiled.filter((g) => g.visible && g.fn && !g.isPolar).map((g) => {
      const pts: string[] = [];
      for (let i = 0; i <= 400; i++) {
        const x = xMin + (i / 400) * (xMax - xMin);
        const y = g.fn!(x, paramValues);
        if (Number.isFinite(y) && Math.abs(y) < 1e4) {
          pts.push(`${toPxX(x).toFixed(1)},${toPxY(y).toFixed(1)}`);
        }
      }
      return `<polyline fill="none" stroke="${g.color}" stroke-width="2" points="${pts.join(' ')}"/>`;
    });
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" style="background:#fff">
      <line x1="0" y1="${toPxY(0)}" x2="${w}" y2="${toPxY(0)}" stroke="#334155"/>
      <line x1="${toPxX(0)}" y1="0" x2="${toPxX(0)}" y2="${h}" stroke="#334155"/>
      ${paths.join('\n')}
    </svg>`;
    downloadTextFile('calcverse-graph.svg', svg, 'image/svg+xml');
    notify('Exported graph as SVG', 'success');
  };

  const tableRows = useMemo(() => {
    const target = compiled.find((g) => g.visible && !g.isPolar && g.fn);
    if (!target?.fn) return [];
    const rows: { x: number; y: string }[] = [];
    for (let x = -5; x <= 5; x += 1) {
      const y = target.fn(x, paramValues);
      rows.push({ x, y: Number.isFinite(y) ? formatNumber(y, 5) : 'undef' });
    }
    return rows;
  }, [compiled, paramValues]);

  return (
    <div
      ref={containerRef}
      className={`${fullscreen ? 'fixed inset-0 z-50 bg-[var(--cv-bg)] p-4 overflow-auto' : 'max-w-7xl mx-auto'} grid grid-cols-1 lg:grid-cols-3 gap-5`}
    >
      {/* Equation List & Sliders */}
      <div className="space-y-4">
        <div className="cv-surface rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--cv-text)]">Equations</h2>
            <button
              type="button"
              onClick={() =>
                setGraphs((prev) => [
                  ...prev,
                  {
                    id: `g-${Date.now()}`,
                    expr: 'cos(x)',
                    color: PALETTE[prev.length % PALETTE.length],
                    visible: true,
                    kind: 'explicit',
                  },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--cv-accent)] hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Add curve
            </button>
          </div>
          <div className="space-y-2">
            {graphs.map((g) => (
              <div key={g.id} className="flex items-center gap-2">
                <input
                  type="color"
                  value={g.color}
                  onChange={(e) =>
                    setGraphs((prev) => prev.map((it) => (it.id === g.id ? { ...it, color: e.target.value } : it)))
                  }
                  className="w-6 h-6 rounded border-0 cursor-pointer shrink-0 bg-transparent"
                  aria-label="Curve color"
                />
                <input
                  type="text"
                  value={g.expr}
                  onChange={(e) =>
                    setGraphs((prev) => prev.map((it) => (it.id === g.id ? { ...it, expr: e.target.value } : it)))
                  }
                  placeholder="y = x^2, r = 3*cos(2*t), y < x"
                  className="cv-input flex-1 rounded-lg px-2.5 py-1.5 text-xs font-mono min-w-0"
                />
                <button
                  type="button"
                  onClick={() =>
                    setGraphs((prev) => prev.map((it) => (it.id === g.id ? { ...it, visible: !it.visible } : it)))
                  }
                  className="p-1.5 rounded-md hover:bg-[var(--cv-surface-muted)] text-[var(--cv-text-muted)]"
                  aria-label="Toggle visibility"
                >
                  {g.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setGraphs((prev) => prev.filter((it) => it.id !== g.id))}
                  className="p-1.5 rounded-md hover:bg-[var(--cv-surface-muted)] text-[var(--cv-text-subtle)] hover:text-red-500"
                  aria-label="Delete curve"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[var(--cv-text-subtle)]">
            Supports explicit (x²), polar (r = 3cos(2t)), inequalities (y &lt; x+1), and custom parameters (a, b, c).
          </p>
        </div>

        {/* Parameter Sliders */}
        {Object.values(params).length > 0 && (
          <div className="cv-surface rounded-2xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--cv-text)]">Parameter Sliders</h3>
            <div className="space-y-3">
              {Object.values(params).map((p) => (
                <div key={p.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-semibold text-[var(--cv-text)]">
                      {p.name} = {p.value}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setParams((prev) => ({ ...prev, [p.name]: { ...p, playing: !p.playing } }))
                      }
                      className="p-1 rounded hover:bg-[var(--cv-surface-muted)] text-[var(--cv-accent)]"
                      aria-label={p.playing ? `Pause ${p.name}` : `Animate ${p.name}`}
                    >
                      {p.playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    </button>
                  </div>
                  <input
                    type="range"
                    min={p.min}
                    max={p.max}
                    step={p.step}
                    value={p.value}
                    onChange={(e) =>
                      setParams((prev) => ({
                        ...prev,
                        [p.name]: { ...p, value: Number(e.target.value) },
                      }))
                    }
                    className="w-full accent-[var(--cv-accent)]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Analysis Controls */}
        <div className="cv-surface rounded-2xl p-4 space-y-3 text-xs">
          <h3 className="text-sm font-semibold text-[var(--cv-text)]">Analysis & Shading</h3>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={showTangent} onChange={(e) => setShowTangent(e.target.checked)} />
            <span>Tangent line & slope at x₀ =</span>
            <input
              type="number"
              step="0.5"
              value={traceX}
              onChange={(e) => setTraceX(Number(e.target.value))}
              className="cv-input w-16 rounded px-1.5 py-0.5 font-mono"
            />
          </label>
          <label className="flex items-center gap-2 flex-wrap">
            <input type="checkbox" checked={shadeIntegral} onChange={(e) => setShadeIntegral(e.target.checked)} />
            <span>Integral from</span>
            <input
              type="number"
              value={intA}
              onChange={(e) => setIntA(Number(e.target.value))}
              className="cv-input w-14 rounded px-1.5 py-0.5 font-mono"
            />
            <span>to</span>
            <input
              type="number"
              value={intB}
              onChange={(e) => setIntB(Number(e.target.value))}
              className="cv-input w-14 rounded px-1.5 py-0.5 font-mono"
            />
          </label>
          {analysis && (
            <div className="pt-2 border-t border-[var(--cv-border)] space-y-1 font-mono text-[11px] text-[var(--cv-text-muted)]">
              <div>Y-intercept: {analysis.yInt !== null ? formatNumber(analysis.yInt, 4) : '—'}</div>
              <div>Roots in view: {analysis.roots.length ? analysis.roots.map((r) => Number(r.toFixed(3))).join(', ') : 'none'}</div>
              {showTangent && analysis.slope !== null && (
                <div>f′({traceX}) ≈ {formatNumber(analysis.slope, 4)}</div>
              )}
              {shadeIntegral && analysis.integral !== null && (
                <div>∫ f(x) dx ≈ {formatNumber(analysis.integral, 5)}</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Interactive Canvas */}
      <div className="lg:col-span-2 space-y-3">
        <div className="cv-surface rounded-2xl p-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => zoom(0.75)} className="cv-key p-1.5 rounded-lg" title="Zoom in"><ZoomIn className="w-4 h-4" /></button>
              <button type="button" onClick={() => zoom(1.33)} className="cv-key p-1.5 rounded-lg" title="Zoom out"><ZoomOut className="w-4 h-4" /></button>
              <button type="button" onClick={resetView} className="cv-key p-1.5 rounded-lg" title="Reset view"><RotateCcw className="w-4 h-4" /></button>
              <button type="button" onClick={() => setShowGrid((s) => !s)} className="cv-key px-2.5 py-1.5 rounded-lg font-medium">{showGrid ? 'Grid On' : 'Grid Off'}</button>
              <button type="button" onClick={() => setShowLabels((s) => !s)} className="cv-key px-2.5 py-1.5 rounded-lg font-medium">{showLabels ? 'Labels On' : 'Labels Off'}</button>
              <button type="button" onClick={() => setShowTable((s) => !s)} className="cv-key px-2.5 py-1.5 rounded-lg font-medium">Table</button>
            </div>
            <div className="flex items-center gap-1.5">
              {hoverCoord && (
                <span className="font-mono text-[var(--cv-text-subtle)] tabular-nums mr-1">
                  ({hoverCoord.x.toFixed(2)}, {hoverCoord.y.toFixed(2)})
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  if (canvasRef.current) downloadCanvasPNG(canvasRef.current, 'calcverse-graph.png');
                  notify('Exported PNG', 'success');
                }}
                className="cv-key px-2 py-1.5 rounded-lg inline-flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> PNG
              </button>
              <button type="button" onClick={exportSVG} className="cv-key px-2 py-1.5 rounded-lg">SVG</button>
              <button
                type="button"
                onClick={() => setFullscreen((f) => !f)}
                className="cv-key p-1.5 rounded-lg"
                title="Toggle fullscreen"
              >
                {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={() => { dragRef.current = null; }}
            onMouseLeave={() => { dragRef.current = null; setHoverCoord(null); }}
            className="w-full h-[420px] md:h-[480px] rounded-xl border border-[var(--cv-border)] cursor-crosshair block"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {[
              { label: 'X min', val: xMin, set: setXMin },
              { label: 'X max', val: xMax, set: setXMax },
              { label: 'Y min', val: yMin, set: setYMin },
              { label: 'Y max', val: yMax, set: setYMax },
            ].map((item) => (
              <label key={item.label} className="flex items-center gap-2">
                <span className="text-[var(--cv-text-subtle)] shrink-0">{item.label}</span>
                <input
                  type="number"
                  value={Number(item.val.toFixed(2))}
                  onChange={(e) => item.set(Number(e.target.value))}
                  className="cv-input w-full rounded px-2 py-1 font-mono"
                />
              </label>
            ))}
          </div>
        </div>

        {showTable && (
          <div className="cv-surface rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--cv-text)]">X–Y Value Table</h3>
              <button
                type="button"
                onClick={() =>
                  downloadCSV(
                    'calcverse-table.csv',
                    ['x', 'y'],
                    tableRows.map((r) => [r.x, r.y])
                  )
                }
                className="text-xs font-medium text-[var(--cv-accent)] hover:underline"
              >
                Export CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-[var(--cv-border)] text-[var(--cv-text-subtle)]">
                    <th className="py-1.5 text-left">x</th>
                    <th className="py-1.5 text-right">f(x)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--cv-border)]">
                  {tableRows.map((r) => (
                    <tr key={r.x}>
                      <td className="py-1.5">{r.x}</td>
                      <td className="py-1.5 text-right">{r.y}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
