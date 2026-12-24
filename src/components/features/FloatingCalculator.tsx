import React, { useRef, useState } from 'react';
import { Minus, X, GripHorizontal } from 'lucide-react';
import { useCalc } from '../../context/CalcContext';
import { evaluateExpression } from '../../core/mathEngine';

export const FloatingCalculator: React.FC = () => {
  const { floatingOpen, setFloatingOpen, settings } = useCalc();
  const [pos, setPos] = useState({ x: 32, y: 88 });
  const [minimized, setMinimized] = useState(false);
  const [expr, setExpr] = useState('0');
  const dragRef = useRef<{ ox: number; oy: number } | null>(null);

  if (!floatingOpen) return null;

  const evalNow = () => {
    const res = evaluateExpression(expr, { angleMode: settings.angleMode, precision: settings.precision });
    setExpr(res.ok ? res.formatted ?? '0' : 'Error');
  };

  const press = (val: string) => {
    setExpr((prev) => (prev === '0' || prev === 'Error' ? val : prev + val));
  };

  return (
    <div
      style={{ left: pos.x, top: pos.y }}
      className="fixed z-[65] w-64 rounded-2xl shadow-xl border border-[var(--cv-border-strong)] bg-[var(--cv-surface)] overflow-hidden"
    >
      <div
        onMouseDown={(e) => {
          dragRef.current = { ox: e.clientX - pos.x, oy: e.clientY - pos.y };
          const onMove = (ev: MouseEvent) => {
            if (!dragRef.current) return;
            setPos({
              x: Math.max(0, Math.min(window.innerWidth - 260, ev.clientX - dragRef.current.ox)),
              y: Math.max(0, Math.min(window.innerHeight - 60, ev.clientY - dragRef.current.oy)),
            });
          };
          const onUp = () => {
            dragRef.current = null;
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
          };
          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        }}
        className="flex items-center justify-between px-3 py-2 bg-[var(--cv-surface-muted)] cursor-move select-none"
      >
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <GripHorizontal className="w-3.5 h-3.5 text-[var(--cv-text-subtle)]" />
          Quick Calc
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setMinimized((m) => !m)} className="p-1 hover:bg-[var(--cv-surface-hover)] rounded" aria-label="Minimize">
            <Minus className="w-3 h-3" />
          </button>
          <button type="button" onClick={() => setFloatingOpen(false)} className="p-1 hover:bg-[var(--cv-surface-hover)] rounded" aria-label="Close floating calculator">
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {!minimized && (
        <div className="p-3 space-y-2.5">
          <input
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') evalNow(); }}
            className="cv-input w-full rounded-lg px-2.5 py-2 text-right font-mono text-lg font-semibold"
          />
          <div className="grid grid-cols-4 gap-1.5 text-xs font-mono">
            {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '(', ')'].map((k) => (
              <button key={k} type="button" onClick={() => press(k)} className="cv-key py-2 rounded-lg font-semibold">
                {k === '*' ? '×' : k === '/' ? '÷' : k}
              </button>
            ))}
            <button type="button" onClick={() => setExpr('0')} className="cv-key-op py-2 rounded-lg font-semibold">AC</button>
            <button type="button" onClick={() => setExpr((p) => p.slice(0, -1) || '0')} className="cv-key-op py-2 rounded-lg font-semibold">DEL</button>
            <button type="button" onClick={() => press('+')} className="cv-key-op py-2 rounded-lg font-semibold">+</button>
            <button type="button" onClick={evalNow} className="cv-key-primary py-2 rounded-lg font-semibold">=</button>
          </div>
        </div>
      )}
    </div>
  );
};
