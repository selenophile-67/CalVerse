# CalcVerse — The Ultimate All-in-One Calculator

<p align="center"><strong>One Calculator. Infinite Possibilities.</strong></p>

CalcVerse is a modern, responsive, offline-capable mathematical workspace uniting 18 specialized calculator modes, an interactive graphing plane, step-by-step explanations, a searchable KaTeX formula library, IndexedDB mathematical notebooks, voice input, split-screen mode, and a draggable floating calculator — all running directly inside the browser.

## Calculator Modes

1. **Standard Calculator** — BODMAS/PEMDAS, nested parentheses, %, mod, powers/roots, memory slots (`MC/MR/M+/M−/MS`), undo/redo, keyboard input, and step-by-step evaluation.
2. **Scientific Calculator** — Trig, inverse trig, hyperbolic, DEG/RAD/GRAD, logarithms (log₁₀, ln, log₂, custom base), combinatorics, searchable constants library, custom user functions, scientific/engineering notation, and exact fraction readout.
3. **Graphing Calculator** — Interactive HTML5 Canvas coordinate plane supporting multiple equations, polar curves, inequalities, auto-detected parameter sliders with animation, zoom/pan, roots, tangent lines, definite integral shading, X–Y tables, and PNG/SVG/CSV exports.
4. **Programmer Calculator** — 64-bit `BigInt` base conversion (Base 2–36), BYTE/WORD/DWORD/QWORD signed/unsigned modes, clickable binary bit editor, bitwise ops, Gray code, BCD, ASCII/Unicode, IEEE 754 float64 inspector, IPv4 subnet calculator, and logic gate truth tables.
5. **Equation Solver** — Linear, quadratic (real & complex roots with steps), cubic, 2×2 simultaneous systems, nonlinear Newton-Raphson, and quadratic inequalities.
6. **Matrix Calculator** — Dynamic grids (up to 6×6), add/subtract/multiply/divide/scalar/power, transpose, determinant, inverse, adjoint, cofactors, trace, rank, REF/RREF with row operations, LU decomposition, 2×2 eigenvalues/eigenvectors, and CSV export.
7. **Calculus Calculator** — Numerical differentiation (1st & 2nd order), tangent/normal lines, Simpson's & Trapezoidal definite integration with shaded SVG curve, left/right limits, and Maclaurin series expansion.
8. **Statistical Calculator** — Descriptive statistics, quartiles, IQR, skewness, kurtosis, outliers, linear regression with Pearson `r` & `R²`, SVG bar/histogram/box/scatter charts, and CSV export.
9. **Probability Calculator** — Permutations, combinations, binomial/normal/Poisson distributions, Bayes' theorem, and coin/dice/Monte Carlo π simulators.
10. **Complex Number Calculator** — Rectangular & polar operations, conjugate, powers (De Moivre), roots, `exp`/`ln`, and interactive Argand diagram.
11. **Fraction Calculator** — Exact `BigInt` fraction arithmetic, mixed numbers, comparison, LCD, decimal/percent conversion, and KaTeX steps.
12. **Geometry & Mensuration** — 2D shapes, 3D solids, and coordinate geometry with labeled SVG diagrams and formulas.
13. **Number Theory** — Extended Euclidean GCD/LCM, Sieve of Eratosthenes, prime factorization, divisors, modular exponentiation/inverse, fast Fibonacci, perfect/Armstrong/palindrome checks, and Roman numerals.
14. **Unit Converter** — 27 physical/engineering/cooking unit categories plus optional live/manual Currency conversion (never fabricates live rates).
15. **Financial Calculator** — Loan EMI with amortization schedule, simple/compound interest, SIP, GST/discount, CAGR/ROI, and tip/bill splitter.
16. **Date & Time** — Age calculator, working days, leap years, Unix timestamps, stopwatch, and Pomodoro timer.
17. **Engineering & Physics** — Ohm's law, series/parallel resistance, 4-band resistor color decoder, mechanics, ideal gas law, optics/waves, and chemistry pH/dilution.
18. **Health & Lifestyle** — Adult-validated BMI, BMR/TDEE, ideal weight range, heart-rate zones, hydration, and running pace.

## Security & Precision

- **No `eval()` or `new Function()`** — Expressions are tokenized and parsed by a custom recursive-descent parser and AST evaluator (`src/core/mathEngine.ts`).
- **Fixed-width `BigInt`** arithmetic for Programmer and exact Fraction modes.
- **Local persistence** via `localStorage` (settings, history, memory, custom functions, saved graphs) and `IndexedDB` (notebooks).
- **Offline PWA** via `public/manifest.webmanifest` and `public/sw.js`.

## Keyboard Shortcuts

- `Ctrl + K`: Global calculator search
- `Alt + 1` to `Alt + 6`: Jump to Standard, Scientific, Graphing, Programmer, Equation Solver, Matrix
- `Enter`: Evaluate expression
- `Esc`: Clear or close active modal
- `Ctrl + Z` / `Ctrl + Shift + Z`: Undo / Redo (Standard Calculator)

## Development

```bash
npm install
npm run dev
npm run lint
npm run build
```
