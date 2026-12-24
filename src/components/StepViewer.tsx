import React from 'react';
import type { CalcStep } from '../types';
import { MathText } from './MathText';

interface StepViewerProps {
  steps: CalcStep[];
  title?: string;
  onClose?: () => void;
}

export const StepViewer: React.FC<StepViewerProps> = ({
  steps,
  title = 'Step-by-Step Solution',
  onClose,
}) => {
  if (!steps.length) return null;

  return (
    <div className="cv-surface rounded-xl p-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--cv-border)]">
        <h3 className="text-sm font-semibold text-[var(--cv-text)]">{title}</h3>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-[var(--cv-text-subtle)] hover:text-[var(--cv-text)] whitespace-nowrap"
          >
            Hide steps
          </button>
        )}
      </div>
      <ol className="mt-3 space-y-2.5">
        {steps.map((step, idx) => (
          <li
            key={idx}
            className="flex gap-3 items-start text-sm pb-2.5 last:pb-0 border-b last:border-b-0 border-[var(--cv-border)]"
          >
            <span className="shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-xs font-mono font-semibold bg-[var(--cv-surface-muted)] text-[var(--cv-text-muted)]">
              {idx + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-[var(--cv-text-muted)]">{step.title}</div>
              {step.latex ? (
                <div className="mt-1 overflow-x-auto">
                  <MathText latex={step.latex} />
                </div>
              ) : (
                <div className="mt-0.5 font-mono text-sm text-[var(--cv-text)] break-words">
                  {step.expression}
                </div>
              )}
              {step.explanation && (
                <p className="mt-1 text-xs text-[var(--cv-text-subtle)]">{step.explanation}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
};
