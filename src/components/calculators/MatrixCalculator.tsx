import React, { useState } from 'react';
import {
  matAdd, matAdjoint, matCofactors, matDet, matEigen2x2, matInverse,
  matLU, matMul, matPower, matRREF, matScalar, matSub, matTrace, matTranspose,
  type Matrix,
} from '../../core/mathUtils';
import { useCalc } from '../../context/CalcContext';
import { downloadCSV } from '../../utils/export';

const makeMat = (rows: number, cols: number, fill: (i: number, j: number) => number): Matrix =>
  Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => fill(i, j)));

export const MatrixCalculator: React.FC = () => {
  const { addHistory, notify } = useCalc();
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [matA, setMatA] = useState<Matrix>([
    [2, 1, 1],
    [1, 3, 2],
    [1, 0, 0],
  ]);
  const [matB, setMatB] = useState<Matrix>([
    [1, 0, 2],
    [0, 1, 1],
    [2, 1, 0],
  ]);
  const [scalar, setScalar] = useState(2);
  const [power, setPower] = useState(2);
  const [resultMat, setResultMat] = useState<Matrix | null>(null);
  const [resultLabel, setResultLabel] = useState('');
  const [resultText, setResultText] = useState('');
  const [rowSteps, setRowSteps] = useState<string[]>([]);
  const [error, setError] = useState('');

  const resize = (r: number, c: number) => {
    const nr = Math.max(1, Math.min(6, r));
    const nc = Math.max(1, Math.min(6, c));
    setRows(nr);
    setCols(nc);
    setMatA((prev) => makeMat(nr, nc, (i, j) => prev[i]?.[j] ?? (i === j ? 1 : 0)));
    setMatB((prev) => makeMat(nr, nc, (i, j) => prev[i]?.[j] ?? 0));
  };

  const runOp = (op: string) => {
    setError('');
    setRowSteps([]);
    setResultText('');
    setResultMat(null);
    try {
      switch (op) {
        case 'A+B': {
          const m = matAdd(matA, matB);
          setResultMat(m); setResultLabel('A + B');
          break;
        }
        case 'A-B': {
          const m = matSub(matA, matB);
          setResultMat(m); setResultLabel('A − B');
          break;
        }
        case 'A*B': {
          const m = matMul(matA, matB);
          setResultMat(m); setResultLabel('A × B');
          break;
        }
        case 'A/B': {
          const invB = matInverse(matB);
          const m = matMul(matA, invB);
          setResultMat(m); setResultLabel('A · B⁻¹');
          break;
        }
        case 'kA': {
          const m = matScalar(matA, scalar);
          setResultMat(m); setResultLabel(`${scalar} · A`);
          break;
        }
        case 'T': {
          const m = matTranspose(matA);
          setResultMat(m); setResultLabel('Transpose (Aᵀ)');
          break;
        }
        case 'det': {
          const d = matDet(matA);
          setResultLabel('Determinant');
          setResultText(`det(A) = ${Number(d.toFixed(6))}`);
          addHistory('matrix', `det(A ${rows}×${cols})`, `${Number(d.toFixed(6))}`);
          break;
        }
        case 'inv': {
          const m = matInverse(matA);
          setResultMat(m); setResultLabel('Inverse (A⁻¹)');
          break;
        }
        case 'adj': {
          const m = matAdjoint(matA);
          setResultMat(m); setResultLabel('Adjoint adj(A)');
          break;
        }
        case 'cof': {
          const m = matCofactors(matA);
          setResultMat(m); setResultLabel('Cofactor Matrix');
          break;
        }
        case 'trace': {
          const tr = matTrace(matA);
          setResultLabel('Trace');
          setResultText(`tr(A) = ${Number(tr.toFixed(6))}`);
          break;
        }
        case 'pow': {
          const m = matPower(matA, power);
          setResultMat(m); setResultLabel(`A^${power}`);
          break;
        }
        case 'ref': {
          const r = matRREF(matA, false);
          setResultMat(r.result);
          setResultLabel(`Row Echelon Form (Rank = ${r.rank})`);
          setRowSteps(r.steps);
          break;
        }
        case 'rref': {
          const r = matRREF(matA, true);
          setResultMat(r.result);
          setResultLabel(`RREF (Rank = ${r.rank})`);
          setRowSteps(r.steps);
          break;
        }
        case 'lu': {
          const { L, U } = matLU(matA);
          setResultMat(U);
          setResultLabel('LU Decomposition (U shown, L below)');
          setRowSteps(L.map((row, i) => `L row ${i + 1}: [${row.map((v) => v.toFixed(3)).join(', ')}]`));
          break;
        }
        case 'eigen': {
          if (rows !== 2 || cols !== 2) {
            throw new Error('Analytical eigenvalues/vectors currently support 2×2 matrices. Resize to 2×2.');
          }
          const eg = matEigen2x2(matA);
          setResultLabel('Eigenvalues & Eigenvectors');
          setResultText(`${eg.values.join(', ')}`);
          setRowSteps(eg.vectors);
          break;
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Matrix error');
    }
  };

  const renderGrid = (label: string, m: Matrix, setM: React.Dispatch<React.SetStateAction<Matrix>>) => (
    <div className="cv-surface rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--cv-text)]">{label}</h3>
        <div className="flex gap-1.5 text-[11px]">
          <button type="button" onClick={() => setM(makeMat(rows, cols, (i, j) => (i === j ? 1 : 0)))} className="cv-key px-2 py-0.5 rounded">I</button>
          <button type="button" onClick={() => setM(makeMat(rows, cols, () => 0))} className="cv-key px-2 py-0.5 rounded">0</button>
          <button type="button" onClick={() => setM(makeMat(rows, cols, () => Math.floor(Math.random() * 9) - 2))} className="cv-key px-2 py-0.5 rounded">Rand</button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(3.2rem, 1fr))` }}>
          {m.map((row, i) =>
            row.map((val, j) => (
              <input
                key={`${i}-${j}`}
                type="number"
                value={val}
                onChange={(e) => {
                  const num = Number(e.target.value);
                  setM((prev) => prev.map((r, ri) => (ri === i ? r.map((c, ci) => (ci === j ? num : c)) : r)));
                }}
                className="cv-input rounded-lg px-2 py-1.5 text-center font-mono text-xs tabular-nums"
                aria-label={`${label} row ${i + 1} col ${j + 1}`}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="cv-surface rounded-2xl p-4 flex flex-wrap items-center gap-4 text-xs">
        <label className="flex items-center gap-2">
          <span>Rows</span>
          <input type="number" min={1} max={6} value={rows} onChange={(e) => resize(Number(e.target.value), cols)} className="cv-input w-16 rounded-md px-2 py-1 font-mono" />
        </label>
        <label className="flex items-center gap-2">
          <span>Cols</span>
          <input type="number" min={1} max={6} value={cols} onChange={(e) => resize(rows, Number(e.target.value))} className="cv-input w-16 rounded-md px-2 py-1 font-mono" />
        </label>
        <label className="flex items-center gap-2">
          <span>Scalar k</span>
          <input type="number" value={scalar} onChange={(e) => setScalar(Number(e.target.value))} className="cv-input w-16 rounded-md px-2 py-1 font-mono" />
        </label>
        <label className="flex items-center gap-2">
          <span>Power n</span>
          <input type="number" value={power} onChange={(e) => setPower(Number(e.target.value))} className="cv-input w-16 rounded-md px-2 py-1 font-mono" />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderGrid('Matrix A', matA, setMatA)}
        {renderGrid('Matrix B', matB, setMatB)}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          ['A+B', 'A + B'], ['A-B', 'A − B'], ['A*B', 'A × B'], ['A/B', 'A · B⁻¹'],
          ['kA', 'k · A'], ['T', 'Aᵀ'], ['det', 'det(A)'], ['inv', 'A⁻¹'],
          ['adj', 'adj(A)'], ['cof', 'Cofactors'], ['trace', 'Trace'], ['pow', 'Aⁿ'],
          ['ref', 'REF'], ['rref', 'RREF'], ['lu', 'LU'], ['eigen', 'Eigen (2×2)'],
        ].map(([id, label]) => (
          <button key={id} type="button" onClick={() => runOp(id)} className="cv-key-op px-3 py-2 rounded-lg text-xs font-mono font-semibold">
            {label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {(resultMat || resultText) && (
        <div className="cv-surface rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--cv-text)]">{resultLabel}</h3>
            {resultMat && (
              <button
                type="button"
                onClick={() => {
                  downloadCSV('matrix-result.csv', resultMat[0].map((_, i) => `c${i + 1}`), resultMat.map((r) => r.map((v) => Number(v.toFixed(6)))));
                  notify('Exported CSV', 'success');
                }}
                className="text-xs text-[var(--cv-accent)] hover:underline"
              >
                Export CSV
              </button>
            )}
          </div>
          {resultText && <div className="font-mono text-xl font-semibold text-[var(--cv-text)] tabular-nums">{resultText}</div>}
          {resultMat && (
            <div className="overflow-x-auto">
              <table className="font-mono text-sm tabular-nums border-collapse">
                <tbody>
                  {resultMat.map((row, i) => (
                    <tr key={i}>
                      {row.map((v, j) => (
                        <td key={j} className="px-4 py-2 border border-[var(--cv-border)] text-right bg-[var(--cv-surface-muted)]">
                          {Number(v.toFixed(4))}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {rowSteps.length > 0 && (
            <div className="pt-3 border-t border-[var(--cv-border)] space-y-1 text-xs font-mono text-[var(--cv-text-muted)]">
              {rowSteps.map((st, idx) => <div key={idx}>{st}</div>)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
