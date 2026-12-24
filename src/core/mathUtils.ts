// BigInt Fraction, Complex, Matrix, Number Theory, Statistics, Probability, Calculus & Solver Utilities

export interface Fraction {
  num: bigint;
  den: bigint;
}

export function bigAbs(a: bigint): bigint {
  return a < 0n ? -a : a;
}

export function bigGcd(a: bigint, b: bigint): bigint {
  let x = bigAbs(a);
  let y = bigAbs(b);
  while (y !== 0n) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === 0n ? 1n : x;
}

export function bigLcm(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  return (bigAbs(a) / bigGcd(a, b)) * bigAbs(b);
}

export function simplifyFraction(f: Fraction): Fraction {
  if (f.den === 0n) throw new Error('Denominator cannot be zero');
  if (f.num === 0n) return { num: 0n, den: 1n };
  const sign = f.den < 0n ? -1n : 1n;
  const n = f.num * sign;
  const d = f.den * sign;
  const g = bigGcd(n, d);
  return { num: n / g, den: d / g };
}

export function parseFractionInput(raw: string): Fraction {
  const s = raw.trim();
  if (!s) throw new Error('Empty fraction input');
  // Mixed fraction e.g. "2 3/4" or "-2 3/4"
  const mixed = s.match(/^(-?\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) {
    const w = BigInt(mixed[1]);
    const n = BigInt(mixed[2]);
    const d = BigInt(mixed[3]);
    if (d === 0n) throw new Error('Denominator cannot be zero');
    const sign = w < 0n || mixed[1].startsWith('-') ? -1n : 1n;
    return simplifyFraction({ num: sign * (bigAbs(w) * d + n), den: d });
  }
  // Simple fraction a/b
  const frac = s.match(/^(-?\d+)\s*\/\s*(-?\d+)$/);
  if (frac) {
    return simplifyFraction({ num: BigInt(frac[1]), den: BigInt(frac[2]) });
  }
  // Decimal or integer
  if (/^-?\d+(\.\d+)?$/.test(s)) {
    if (!s.includes('.')) return { num: BigInt(s), den: 1n };
    const [intPart, decPart] = s.split('.');
    const scale = 10n ** BigInt(decPart.length);
    const sign = s.startsWith('-') ? -1n : 1n;
    const absInt = bigAbs(BigInt(intPart));
    return simplifyFraction({ num: sign * (absInt * scale + BigInt(decPart)), den: scale });
  }
  throw new Error(`Invalid fraction format: "${s}"`);
}

export function fractionToMixedString(f: Fraction): string {
  const s = simplifyFraction(f);
  if (s.den === 1n) return s.num.toString();
  const absN = bigAbs(s.num);
  if (absN < s.den) return `${s.num}/${s.den}`;
  const whole = absN / s.den;
  const rem = absN % s.den;
  const sign = s.num < 0n ? '-' : '';
  return rem === 0n ? `${sign}${whole}` : `${sign}${whole} ${rem}/${s.den}`;
}

// Complex Numbers
export interface Complex {
  re: number;
  im: number;
}

export const cAdd = (a: Complex, b: Complex): Complex => ({ re: a.re + b.re, im: a.im + b.im });
export const cSub = (a: Complex, b: Complex): Complex => ({ re: a.re - b.re, im: a.im - b.im });
export const cMul = (a: Complex, b: Complex): Complex => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
});
export const cDiv = (a: Complex, b: Complex): Complex => {
  const denom = b.re * b.re + b.im * b.im;
  if (denom === 0) throw new Error('Division by zero complex number');
  return {
    re: (a.re * b.re + a.im * b.im) / denom,
    im: (a.im * b.re - a.re * b.im) / denom,
  };
};
export const cConj = (a: Complex): Complex => ({ re: a.re, im: -a.im });
export const cAbs = (a: Complex): number => Math.hypot(a.re, a.im);
export const cArg = (a: Complex): number => Math.atan2(a.im, a.re);
export const cExp = (a: Complex): Complex => {
  const er = Math.exp(a.re);
  return { re: er * Math.cos(a.im), im: er * Math.sin(a.im) };
};
export const cLog = (a: Complex): Complex => {
  const r = cAbs(a);
  if (r === 0) throw new Error('Logarithm of zero is undefined');
  return { re: Math.log(r), im: cArg(a) };
};
export const cPow = (a: Complex, n: number): Complex => {
  const r = cAbs(a);
  const theta = cArg(a);
  const rn = Math.pow(r, n);
  return { re: rn * Math.cos(n * theta), im: rn * Math.sin(n * theta) };
};
export const cRoots = (a: Complex, n: number): Complex[] => {
  const k = Math.max(1, Math.min(12, Math.round(n)));
  const r = Math.pow(cAbs(a), 1 / k);
  const theta = cArg(a);
  return Array.from({ length: k }, (_, i) => ({
    re: r * Math.cos((theta + 2 * Math.PI * i) / k),
    im: r * Math.sin((theta + 2 * Math.PI * i) / k),
  }));
};
export const cFormat = (a: Complex, digits = 4): string => {
  const re = Math.abs(a.re) < 1e-10 ? 0 : Number(a.re.toFixed(digits));
  const im = Math.abs(a.im) < 1e-10 ? 0 : Number(a.im.toFixed(digits));
  if (im === 0) return `${re}`;
  if (re === 0) return `${im === 1 ? '' : im === -1 ? '-' : im}i`;
  const sign = im >= 0 ? '+' : '-';
  const absIm = Math.abs(im);
  return `${re} ${sign} ${absIm === 1 ? '' : absIm}i`;
};

// Matrix Engine
export type Matrix = number[][];

export function matClone(m: Matrix): Matrix {
  return m.map((r) => [...r]);
}
export function matAdd(a: Matrix, b: Matrix): Matrix {
  if (a.length !== b.length || a[0].length !== b[0].length) {
    throw new Error(`Dimension mismatch: ${a.length}×${a[0].length} and ${b.length}×${b[0].length} must match for addition`);
  }
  return a.map((row, i) => row.map((v, j) => v + b[i][j]));
}
export function matSub(a: Matrix, b: Matrix): Matrix {
  if (a.length !== b.length || a[0].length !== b[0].length) {
    throw new Error(`Dimension mismatch: ${a.length}×${a[0].length} and ${b.length}×${b[0].length} must match for subtraction`);
  }
  return a.map((row, i) => row.map((v, j) => v - b[i][j]));
}
export function matMul(a: Matrix, b: Matrix): Matrix {
  if (a[0].length !== b.length) {
    throw new Error(`Incompatible dimensions: columns of A (${a[0].length}) must equal rows of B (${b.length})`);
  }
  const out = Array.from({ length: a.length }, () => Array(b[0].length).fill(0));
  for (let i = 0; i < a.length; i++) {
    for (let k = 0; k < a[0].length; k++) {
      for (let j = 0; j < b[0].length; j++) {
        out[i][j] += a[i][k] * b[k][j];
      }
    }
  }
  return out;
}
export function matScalar(a: Matrix, s: number): Matrix {
  return a.map((r) => r.map((v) => v * s));
}
export function matTranspose(a: Matrix): Matrix {
  return a[0].map((_, j) => a.map((row) => row[j]));
}
export function matTrace(a: Matrix): number {
  if (a.length !== a[0].length) throw new Error('Trace is only defined for square matrices');
  return a.reduce((acc, row, i) => acc + row[i], 0);
}
export function matDet(a: Matrix): number {
  const n = a.length;
  if (n !== a[0].length) throw new Error('Determinant is only defined for square matrices');
  const m = matClone(a);
  let det = 1;
  for (let i = 0; i < n; i++) {
    let pivotRow = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(m[r][i]) > Math.abs(m[pivotRow][i])) pivotRow = r;
    }
    if (Math.abs(m[pivotRow][i]) < 1e-12) return 0;
    if (pivotRow !== i) {
      [m[i], m[pivotRow]] = [m[pivotRow], m[i]];
      det *= -1;
    }
    det *= m[i][i];
    for (let r = i + 1; r < n; r++) {
      const f = m[r][i] / m[i][i];
      for (let c = i; c < n; c++) m[r][c] -= f * m[i][c];
    }
  }
  return Math.abs(det) < 1e-12 ? 0 : det;
}
export function matMinor(a: Matrix, row: number, col: number): Matrix {
  return a.filter((_, i) => i !== row).map((r) => r.filter((_, j) => j !== col));
}
export function matCofactors(a: Matrix): Matrix {
  const n = a.length;
  if (n !== a[0].length) throw new Error('Cofactors require a square matrix');
  if (n === 1) return [[1]];
  return a.map((r, i) =>
    r.map((_, j) => ((i + j) % 2 === 0 ? 1 : -1) * matDet(matMinor(a, i, j)))
  );
}
export function matAdjoint(a: Matrix): Matrix {
  return matTranspose(matCofactors(a));
}
export function matInverse(a: Matrix): Matrix {
  const n = a.length;
  if (n !== a[0].length) throw new Error('Inverse is only defined for square matrices');
  const det = matDet(a);
  if (Math.abs(det) < 1e-12) {
    throw new Error('Matrix is singular (determinant = 0) and cannot be inverted');
  }
  const aug = a.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ]);
  for (let i = 0; i < n; i++) {
    let pivotRow = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(aug[r][i]) > Math.abs(aug[pivotRow][i])) pivotRow = r;
    }
    [aug[i], aug[pivotRow]] = [aug[pivotRow], aug[i]];
    const pivot = aug[i][i];
    for (let c = 0; c < 2 * n; c++) aug[i][c] /= pivot;
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = aug[r][i];
      for (let c = 0; c < 2 * n; c++) aug[r][c] -= f * aug[i][c];
    }
  }
  return aug.map((r) => r.slice(n));
}
export function matPower(a: Matrix, p: number): Matrix {
  if (a.length !== a[0].length) throw new Error('Matrix power requires a square matrix');
  const n = a.length;
  const exp = Math.round(p);
  if (exp === 0) return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  if (exp < 0) return matPower(matInverse(a), -exp);
  let res: Matrix = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  let base = matClone(a);
  let k = exp;
  while (k > 0) {
    if (k % 2 === 1) res = matMul(res, base);
    base = matMul(base, base);
    k = Math.floor(k / 2);
  }
  return res;
}
export function matRREF(a: Matrix, reduced = true): { result: Matrix; rank: number; steps: string[] } {
  const m = matClone(a);
  const rows = m.length;
  const cols = m[0].length;
  const steps: string[] = [];
  let lead = 0;

  for (let r = 0; r < rows; r++) {
    if (lead >= cols) break;
    let i = r;
    while (Math.abs(m[i][lead]) < 1e-10) {
      i++;
      if (i === rows) {
        i = r;
        lead++;
        if (lead === cols) return { result: m, rank: r, steps };
      }
    }
    if (i !== r) {
      [m[i], m[r]] = [m[r], m[i]];
      steps.push(`Swap R${i + 1} ↔ R${r + 1}`);
    }
    const lv = m[r][lead];
    if (reduced && Math.abs(lv - 1) > 1e-10) {
      for (let j = 0; j < cols; j++) m[r][j] /= lv;
      steps.push(`R${r + 1} ← R${r + 1} / ${lv.toFixed(3)}`);
    }
    for (let k = reduced ? 0 : r + 1; k < rows; k++) {
      if (k === r) continue;
      const factor = m[k][lead] / m[r][lead];
      if (Math.abs(factor) > 1e-10) {
        for (let j = 0; j < cols; j++) m[k][j] -= factor * m[r][j];
        steps.push(`R${k + 1} ← R${k + 1} − (${factor.toFixed(3)})·R${r + 1}`);
      }
    }
    lead++;
  }
  const rank = m.filter((row) => row.some((v) => Math.abs(v) > 1e-10)).length;
  return { result: m.map((r) => r.map((v) => (Math.abs(v) < 1e-10 ? 0 : v))), rank, steps };
}
export function matLU(a: Matrix): { L: Matrix; U: Matrix } {
  const n = a.length;
  if (n !== a[0].length) throw new Error('LU decomposition requires a square matrix');
  const L: Matrix = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  const U = Array.from({ length: n }, () => Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let k = i; k < n; k++) {
      let sum = 0;
      for (let j = 0; j < i; j++) sum += L[i][j] * U[j][k];
      U[i][k] = a[i][k] - sum;
    }
    if (Math.abs(U[i][i]) < 1e-12) throw new Error('Zero pivot encountered — LU without pivoting undefined for this matrix');
    for (let k = i + 1; k < n; k++) {
      let sum = 0;
      for (let j = 0; j < i; j++) sum += L[k][j] * U[j][i];
      L[k][i] = (a[k][i] - sum) / U[i][i];
    }
  }
  return { L, U };
}
export function matEigen2x2(a: Matrix): { values: string[]; vectors: string[] } {
  const tr = a[0][0] + a[1][1];
  const det = a[0][0] * a[1][1] - a[0][1] * a[1][0];
  const disc = tr * tr - 4 * det;
  if (disc >= 0) {
    const s = Math.sqrt(disc);
    const l1 = (tr + s) / 2;
    const l2 = (tr - s) / 2;
    const vec = (l: number) => {
      if (Math.abs(a[0][1]) > 1e-10) return `[${Number(a[0][1].toFixed(3))}, ${Number((l - a[0][0]).toFixed(3))}]ᵀ`;
      if (Math.abs(a[1][0]) > 1e-10) return `[${Number((l - a[1][1]).toFixed(3))}, ${Number(a[1][0].toFixed(3))}]ᵀ`;
      return Math.abs(l - a[0][0]) < 1e-10 ? '[1, 0]ᵀ' : '[0, 1]ᵀ';
    };
    return {
      values: [`λ₁ = ${Number(l1.toFixed(5))}`, `λ₂ = ${Number(l2.toFixed(5))}`],
      vectors: [`v₁ = ${vec(l1)}`, `v₂ = ${vec(l2)}`],
    };
  }
  const re = Number((tr / 2).toFixed(4));
  const im = Number((Math.sqrt(-disc) / 2).toFixed(4));
  return {
    values: [`λ₁ = ${re} + ${im}i`, `λ₂ = ${re} − ${im}i`],
    vectors: ['Complex eigenvectors (non-real spectrum)'],
  };
}

// Number Theory
export function isPrime(n: bigint): boolean {
  if (n < 2n) return false;
  if (n === 2n || n === 3n) return true;
  if (n % 2n === 0n || n % 3n === 0n) return false;
  for (let i = 5n; i * i <= n; i += 6n) {
    if (n % i === 0n || n % (i + 2n) === 0n) return false;
    if (i > 1000000n) break;
  }
  return true;
}

export function sievePrimes(limit: number): number[] {
  const n = Math.min(Math.max(2, Math.floor(limit)), 100000);
  const sieve = new Uint8Array(n + 1);
  sieve[0] = sieve[1] = 1;
  for (let i = 2; i * i <= n; i++) {
    if (!sieve[i]) {
      for (let j = i * i; j <= n; j += i) sieve[j] = 1;
    }
  }
  const res: number[] = [];
  for (let i = 2; i <= n; i++) if (!sieve[i]) res.push(i);
  return res;
}

export function primeFactorize(num: number): { factor: number; exp: number }[] {
  let n = Math.abs(Math.floor(num));
  if (n < 2) return [];
  const factors: { factor: number; exp: number }[] = [];
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) {
      let exp = 0;
      while (n % d === 0) {
        n /= d;
        exp++;
      }
      factors.push({ factor: d, exp });
    }
  }
  if (n > 1) factors.push({ factor: n, exp: 1 });
  return factors;
}

export function getDivisors(num: number): number[] {
  const n = Math.abs(Math.floor(num));
  if (n === 0) return [];
  const small: number[] = [];
  const large: number[] = [];
  for (let i = 1; i * i <= n; i++) {
    if (n % i === 0) {
      small.push(i);
      if (i !== n / i) large.push(n / i);
    }
  }
  return [...small, ...large.reverse()];
}

export function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  if (mod === 1n) return 0n;
  let result = 1n;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0n) {
    if (e % 2n === 1n) result = (result * b) % mod;
    e >>= 1n;
    b = (b * b) % mod;
  }
  return result;
}

export function extendedGcd(a: bigint, b: bigint): { g: bigint; x: bigint; y: bigint; steps: string[] } {
  const steps: string[] = [];
  let oldR = a, r = b;
  let oldS = 1n, s = 0n;
  let oldT = 0n, t = 1n;
  while (r !== 0n) {
    const q = oldR / r;
    steps.push(`${oldR} = (${q})(${r}) + ${oldR - q * r}`);
    [oldR, r] = [r, oldR - q * r];
    [oldS, s] = [s, oldS - q * s];
    [oldT, t] = [t, oldT - q * t];
  }
  return { g: bigAbs(oldR), x: oldR < 0n ? -oldS : oldS, y: oldR < 0n ? -oldT : oldT, steps };
}

export function toRoman(n: number): string {
  if (n < 1 || n > 3999 || !Number.isInteger(n)) return 'Supported range: 1–3999';
  const pairs: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let rem = n;
  let out = '';
  for (const [val, sym] of pairs) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out;
}

export function fromRoman(s: string): number {
  const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  const upper = s.trim().toUpperCase();
  if (!/^[IVXLCDM]+$/.test(upper)) throw new Error('Invalid Roman numeral characters');
  let total = 0;
  for (let i = 0; i < upper.length; i++) {
    const curr = map[upper[i]];
    const next = map[upper[i + 1]] ?? 0;
    total += curr < next ? -curr : curr;
  }
  return total;
}

export function fastFibonacci(n: number): bigint {
  const k = Math.min(Math.max(0, Math.floor(n)), 2000);
  if (k === 0) return 0n;
  function fibPair(m: number): [bigint, bigint] {
    if (m === 0) return [0n, 1n];
    const [a, b] = fibPair(m >> 1);
    const c = a * (2n * b - a);
    const d = a * a + b * b;
    return m % 2 === 0 ? [c, d] : [d, c + d];
  }
  return fibPair(k)[0];
}

// Statistics helpers
export function computeStats(values: number[]) {
  if (values.length === 0) throw new Error('Dataset is empty');
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const sum = sorted.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  const min = sorted[0];
  const max = sorted[n - 1];
  const range = max - min;
  const median = n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[Math.floor(n / 2)];

  const counts = new Map<number, number>();
  let maxFreq = 0;
  for (const v of sorted) {
    const c = (counts.get(v) ?? 0) + 1;
    counts.set(v, c);
    if (c > maxFreq) maxFreq = c;
  }
  const modes = maxFreq > 1 ? [...counts.entries()].filter(([, c]) => c === maxFreq).map(([v]) => v) : [];

  const popVar = sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0) / n;
  const sampleVar = n > 1 ? sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (n - 1) : 0;
  const popStd = Math.sqrt(popVar);
  const sampleStd = Math.sqrt(sampleVar);

  const percentile = (p: number) => {
    const idx = (p / 100) * (n - 1);
    const lo = Math.floor(idx);
    const hi = Math.ceil(idx);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
  };
  const q1 = percentile(25);
  const q3 = percentile(75);
  const iqr = q3 - q1;
  const outliers = sorted.filter((v) => v < q1 - 1.5 * iqr || v > q3 + 1.5 * iqr);

  const allPos = sorted.every((v) => v > 0);
  const geomMean = allPos ? Math.exp(sorted.reduce((acc, v) => acc + Math.log(v), 0) / n) : null;
  const nonZero = sorted.every((v) => v !== 0);
  const harmMean = nonZero ? n / sorted.reduce((acc, v) => acc + 1 / v, 0) : null;

  const skewness = popStd > 0 ? sorted.reduce((acc, v) => acc + ((v - mean) / popStd) ** 3, 0) / n : 0;
  const kurtosis = popStd > 0 ? sorted.reduce((acc, v) => acc + ((v - mean) / popStd) ** 4, 0) / n - 3 : 0;
  const stderr = sampleStd / Math.sqrt(n);

  return {
    n, sorted, sum, mean, median, modes, min, max, range,
    popVar, sampleVar, popStd, sampleStd, q1, q3, iqr, outliers,
    geomMean, harmMean, skewness, kurtosis, stderr, percentile,
    ci95: [mean - 1.96 * stderr, mean + 1.96 * stderr] as [number, number],
  };
}

// Normal distribution CDF (Abramowitz & Stegun approximation)
export function normalPDF(x: number, mu = 0, sigma = 1): number {
  return (1 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * ((x - mu) / sigma) ** 2);
}

export function erf(x: number): number {
  const sign = x >= 0 ? 1 : -1;
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return sign * y;
}

export function normalCDF(x: number, mu = 0, sigma = 1): number {
  return 0.5 * (1 + erf((x - mu) / (sigma * Math.sqrt(2))));
}

// Simple symbolic polynomial differentiation/integration display helper
export function parseBigIntInBase(str: string, base: number): bigint {
  const clean = str.trim().replace(/^0[xXbBoO]/, '').replace(/\s|_/g, '');
  if (!clean) return 0n;
  const neg = clean.startsWith('-');
  const digits = neg ? clean.slice(1) : clean;
  if (!digits) return 0n;
  const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = 0n;
  const b = BigInt(base);
  for (const ch of digits.toUpperCase()) {
    const val = alphabet.indexOf(ch);
    if (val === -1 || val >= base) {
      throw new Error(`Invalid digit "${ch}" for base ${base}`);
    }
    result = result * b + BigInt(val);
  }
  return neg ? -result : result;
}

export function formatBigIntInBase(value: bigint, base: number): string {
  if (base < 2 || base > 36) throw new Error('Base must be between 2 and 36');
  return value.toString(base).toUpperCase();
}

export function maskToWord(value: bigint, bits: number, signed: boolean): bigint {
  const mod = 1n << BigInt(bits);
  const unsigned = ((value % mod) + mod) % mod;
  if (!signed) return unsigned;
  const signBit = 1n << BigInt(bits - 1);
  return unsigned >= signBit ? unsigned - mod : unsigned;
}
