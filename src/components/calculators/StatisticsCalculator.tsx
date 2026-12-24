import React, { useMemo, useState } from 'react';
import { computeStats } from '../../core/mathUtils';
import { formatNumber } from '../../core/mathEngine';
import { downloadCSV } from '../../utils/export';
import { useCalc } from '../../context/CalcContext';

export const StatisticsCalculator: React.FC = () => {
  const { notify, addHistory } = useCalc();
  const [rawData, setRawData] = useState('2, 4, 6, 8, 10, 12, 12, 14, 18, 22');
  const [chartType, setChartType] = useState<'bar' | 'hist' | 'box' | 'reg'>('bar');
  const [rawY, setRawY] = useState('3, 5, 7, 10, 11, 13, 14, 16, 19, 25');

  const values = useMemo(
    () => rawData.split(/[\s,;]+/).map(Number).filter((n) => Number.isFinite(n)),
    [rawData]
  );
  const yValues = useMemo(
    () => rawY.split(/[\s,;]+/).map(Number).filter((n) => Number.isFinite(n)),
    [rawY]
  );

  const stats = useMemo(() => {
    try { return computeStats(values); }
    catch { return null; }
  }, [values]);

  const regression = useMemo(() => {
    const n = Math.min(values.length, yValues.length);
    if (n < 2) return null;
    const xs = values.slice(0, n);
    const ys = yValues.slice(0, n);
    const mx = xs.reduce((a, b) => a + b, 0) / n;
    const my = ys.reduce((a, b) => a + b, 0) / n;
    let num = 0, dx2 = 0, dy2 = 0;
    for (let i = 0; i < n; i++) {
      num += (xs[i] - mx) * (ys[i] - my);
      dx2 += (xs[i] - mx) ** 2;
      dy2 += (ys[i] - my) ** 2;
    }
    const slope = dx2 === 0 ? 0 : num / dx2;
    const intercept = my - slope * mx;
    const r = dx2 === 0 || dy2 === 0 ? 0 : num / Math.sqrt(dx2 * dy2);
    return { n, xs, ys, slope, intercept, r, r2: r * r };
  }, [values, yValues]);

  const exportStats = () => {
    if (!stats) return;
    downloadCSV('calcverse-stats.csv', ['Metric', 'Value'], [
      ['Count', stats.n], ['Sum', stats.sum], ['Mean', stats.mean],
      ['Median', stats.median], ['Min', stats.min], ['Max', stats.max],
      ['Range', stats.range], ['Population Variance', stats.popVar],
      ['Sample Variance', stats.sampleVar], ['Population Std Dev', stats.popStd],
      ['Sample Std Dev', stats.sampleStd], ['Q1', stats.q1], ['Q3', stats.q3], ['IQR', stats.iqr],
      ['Skewness', stats.skewness], ['Excess Kurtosis', stats.kurtosis],
    ]);
    notify('Exported statistics CSV', 'success');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="cv-surface rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1">
            <span className="text-[var(--cv-text-subtle)]">Dataset X (comma, space, or newline separated)</span>
            <textarea
              rows={2}
              value={rawData}
              onChange={(e) => setRawData(e.target.value)}
              className="cv-input w-full rounded-xl p-3 font-mono text-sm"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[var(--cv-text-subtle)]">Optional Dataset Y (for Linear Regression)</span>
            <textarea
              rows={2}
              value={rawY}
              onChange={(e) => setRawY(e.target.value)}
              className="cv-input w-full rounded-xl p-3 font-mono text-sm"
            />
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1 p-1 rounded-lg bg-[var(--cv-surface-muted)]">
            {([['bar', 'Bar'], ['hist', 'Histogram'], ['box', 'Box Plot'], ['reg', 'Regression']] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setChartType(id)}
                className={`px-3 py-1 text-xs font-medium rounded-md ${
                  chartType === id ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-xs' : 'text-[var(--cv-text-muted)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {stats && (
              <>
                <button
                  type="button"
                  onClick={() => addHistory('statistics', `Mean of ${stats.n} values`, formatNumber(stats.mean, 6))}
                  className="cv-key px-3 py-1.5 rounded-lg text-xs font-medium"
                >
                  Save Mean
                </button>
                <button type="button" onClick={exportStats} className="cv-key-primary px-3 py-1.5 rounded-lg text-xs font-semibold">
                  Export CSV
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {!stats ? (
        <div className="cv-surface rounded-2xl p-6 text-sm text-[var(--cv-text-subtle)]">
          Enter at least one valid number to calculate descriptive statistics.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
            {[
              ['Count (n)', stats.n],
              ['Mean', formatNumber(stats.mean, 6)],
              ['Median', formatNumber(stats.median, 6)],
              ['Mode', stats.modes.length ? stats.modes.join(', ') : 'None'],
              ['Sum', formatNumber(stats.sum, 6)],
              ['Min', formatNumber(stats.min, 6)],
              ['Max', formatNumber(stats.max, 6)],
              ['Range', formatNumber(stats.range, 6)],
              ['Pop Std Dev (σ)', formatNumber(stats.popStd, 6)],
              ['Sample Std Dev (s)', formatNumber(stats.sampleStd, 6)],
              ['Pop Variance (σ²)', formatNumber(stats.popVar, 6)],
              ['Sample Variance (s²)', formatNumber(stats.sampleVar, 6)],
              ['Q1 (25%)', formatNumber(stats.q1, 6)],
              ['Q3 (75%)', formatNumber(stats.q3, 6)],
              ['IQR', formatNumber(stats.iqr, 6)],
              ['Geometric Mean', stats.geomMean !== null ? formatNumber(stats.geomMean, 5) : 'N/A'],
              ['Harmonic Mean', stats.harmMean !== null ? formatNumber(stats.harmMean, 5) : 'N/A'],
              ['Skewness', formatNumber(stats.skewness, 4)],
              ['Excess Kurtosis', formatNumber(stats.kurtosis, 4)],
              ['Outliers (IQR)', stats.outliers.length ? stats.outliers.join(', ') : 'None'],
            ].map(([k, v]) => (
              <div key={String(k)} className="cv-surface rounded-xl p-3">
                <div className="text-[11px] text-[var(--cv-text-subtle)]">{k}</div>
                <div className="font-mono text-sm font-semibold text-[var(--cv-text)] mt-0.5 tabular-nums truncate">{v}</div>
              </div>
            ))}
          </div>

          <div className="cv-surface rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--cv-text)]">
              {chartType === 'bar' && 'Bar Chart'}
              {chartType === 'hist' && 'Frequency Histogram (5 bins)'}
              {chartType === 'box' && 'Box Plot (Min · Q1 · Median · Q3 · Max)'}
              {chartType === 'reg' && 'Scatter Plot & Linear Regression'}
            </h3>

            {chartType === 'bar' && (
              <svg viewBox="0 0 600 200" className="w-full h-48">
                {values.map((v, i) => {
                  const maxAbs = Math.max(...values.map(Math.abs), 1);
                  const bw = Math.max(4, (540 / values.length) - 4);
                  const bh = (Math.abs(v) / maxAbs) * 150;
                  const x = 30 + i * (540 / values.length);
                  return (
                    <g key={i}>
                      <rect x={x} y={170 - bh} width={bw} height={bh} rx="3" fill="#0284c7" opacity="0.88" />
                      {values.length <= 16 && (
                        <text x={x + bw / 2} y={188} textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.65">
                          {v}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            )}

            {chartType === 'hist' && (() => {
              const bins = 5;
              const width = (stats.max - stats.min || 1) / bins;
              const counts = Array(bins).fill(0);
              for (const v of values) {
                const idx = Math.min(bins - 1, Math.floor((v - stats.min) / width));
                counts[idx]++;
              }
              const maxC = Math.max(...counts, 1);
              return (
                <svg viewBox="0 0 600 200" className="w-full h-48">
                  {counts.map((c, i) => {
                    const bw = 96;
                    const x = 50 + i * 100;
                    const bh = (c / maxC) * 140;
                    return (
                      <g key={i}>
                        <rect x={x} y={168 - bh} width={bw} height={bh} fill="#0284c7" opacity="0.82" stroke="var(--cv-surface)" strokeWidth="2" />
                        <text x={x + bw / 2} y={162 - bh} textAnchor="middle" fontSize="11" fill="currentColor">{c}</text>
                        <text x={x + bw / 2} y={188} textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.65">
                          {Number((stats.min + i * width).toFixed(1))}–{Number((stats.min + (i + 1) * width).toFixed(1))}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              );
            })()}

            {chartType === 'box' && (() => {
              const span = stats.max - stats.min || 1;
              const px = (v: number) => 50 + ((v - stats.min) / span) * 500;
              return (
                <svg viewBox="0 0 600 130" className="w-full h-36">
                  <line x1={px(stats.min)} y1="60" x2={px(stats.max)} y2="60" stroke="currentColor" strokeWidth="2" opacity="0.6" />
                  <line x1={px(stats.min)} y1="42" x2={px(stats.min)} y2="78" stroke="currentColor" strokeWidth="2" />
                  <line x1={px(stats.max)} y1="42" x2={px(stats.max)} y2="78" stroke="currentColor" strokeWidth="2" />
                  <rect x={px(stats.q1)} y="32" width={Math.max(4, px(stats.q3) - px(stats.q1))} height="56" rx="4" fill="#0284c7" fillOpacity="0.22" stroke="#0284c7" strokeWidth="2" />
                  <line x1={px(stats.median)} y1="32" x2={px(stats.median)} y2="88" stroke="#0284c7" strokeWidth="3" />
                  {[
                    ['Min', stats.min], ['Q1', stats.q1], ['Med', stats.median], ['Q3', stats.q3], ['Max', stats.max],
                  ].map(([lbl, v]) => (
                    <text key={String(lbl)} x={px(Number(v))} y="112" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.75">
                      {lbl}: {Number(Number(v).toFixed(2))}
                    </text>
                  ))}
                </svg>
              );
            })()}

            {chartType === 'reg' && regression && (() => {
              const minX = Math.min(...regression.xs), maxX = Math.max(...regression.xs);
              const minY = Math.min(...regression.ys), maxY = Math.max(...regression.ys);
              const sx = (x: number) => 40 + ((x - minX) / (maxX - minX || 1)) * 520;
              const sy = (y: number) => 170 - ((y - minY) / (maxY - minY || 1)) * 140;
              return (
                <div className="space-y-2">
                  <div className="text-xs font-mono text-[var(--cv-text-muted)]">
                    ŷ = {formatNumber(regression.slope, 4)}x + {formatNumber(regression.intercept, 4)} · r = {formatNumber(regression.r, 4)} · R² = {formatNumber(regression.r2, 4)}
                  </div>
                  <svg viewBox="0 0 600 200" className="w-full h-48">
                    <line
                      x1={sx(minX)}
                      y1={sy(regression.slope * minX + regression.intercept)}
                      x2={sx(maxX)}
                      y2={sy(regression.slope * maxX + regression.intercept)}
                      stroke="#dc2626"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                    />
                    {regression.xs.map((x, i) => (
                      <circle key={i} cx={sx(x)} cy={sy(regression.ys[i])} r="4.5" fill="#0284c7" />
                    ))}
                  </svg>
                </div>
              );
            })()}
          </div>
        </>
      )}
    </div>
  );
};
