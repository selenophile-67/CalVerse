import type { CalcModeId } from '../types';

export interface FormulaEntry {
  id: string;
  name: string;
  category: string;
  latex: string;
  description: string;
  variables: string;
  example: string;
  mode: CalcModeId;
}

export const FORMULA_LIBRARY: FormulaEntry[] = [
  { id: 'quad', name: 'Quadratic Formula', category: 'Algebra', latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}', description: 'Finds real or complex roots of ax² + bx + c = 0.', variables: 'a ≠ 0, b, c real coefficients', example: 'x² − 5x + 6 = 0 ⇒ x = 2, 3', mode: 'solver' },
  { id: 'arith-sum', name: 'Arithmetic Series Sum', category: 'Basic Mathematics', latex: 'S_n = \\frac{n}{2}\\left(2a + (n-1)d\\right)', description: 'Sum of the first n terms of an arithmetic progression.', variables: 'n terms, a first term, d common difference', example: '1+2+…+10 = 55', mode: 'number-theory' },
  { id: 'geom-sum', name: 'Geometric Series Sum', category: 'Algebra', latex: 'S_n = a\\frac{1 - r^n}{1 - r}', description: 'Sum of the first n terms of a geometric series (r ≠ 1).', variables: 'a first term, r common ratio, n terms', example: 'a=2, r=3, n=4 ⇒ 80', mode: 'number-theory' },
  { id: 'pyth-trig', name: 'Pythagorean Identity', category: 'Trigonometry', latex: '\\sin^2\\theta + \\cos^2\\theta = 1', description: 'Fundamental trigonometric identity on the unit circle.', variables: 'θ angle in degrees or radians', example: 'sin²(30°)+cos²(30°) = 0.25+0.75 = 1', mode: 'scientific' },
  { id: 'law-cos', name: 'Law of Cosines', category: 'Trigonometry', latex: 'c^2 = a^2 + b^2 - 2ab\\cos C', description: 'Relates side lengths and included angle of any triangle.', variables: 'a, b, c sides; C angle opposite c', example: 'Right angle C=90° reduces to a²+b²=c²', mode: 'geometry' },
  { id: 'power-rule', name: 'Power Rule (Derivative)', category: 'Calculus', latex: '\\frac{d}{dx}\\left(x^n\\right) = n x^{n-1}', description: 'Differentiates polynomial and power functions.', variables: 'n real exponent', example: 'd/dx(x³) = 3x²', mode: 'calculus' },
  { id: 'chain-rule', name: 'Chain Rule', category: 'Calculus', latex: '\\frac{d}{dx}[f(g(x))] = f\'(g(x))\\cdot g\'(x)', description: 'Derivative of a composite function.', variables: 'f outer, g inner differentiable functions', example: 'd/dx(sin(x²)) = 2x·cos(x²)', mode: 'calculus' },
  { id: 'taylor', name: 'Taylor Series', category: 'Calculus', latex: 'f(x) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(a)}{n!}(x - a)^n', description: 'Local polynomial expansion of a smooth function around a.', variables: 'a expansion center, n derivative order', example: 'eˣ = 1 + x + x²/2! + x³/3! + …', mode: 'calculus' },
  { id: 'ftc', name: 'Fundamental Theorem of Calculus', category: 'Calculus', latex: '\\int_a^b f(x)\\,dx = F(b) - F(a)', description: 'Connects definite integration with antiderivatives.', variables: 'F\'(x) = f(x)', example: '∫₀¹ x² dx = 1/3', mode: 'calculus' },
  { id: 'det-2x2', name: '2×2 Determinant & Inverse', category: 'Linear Algebra', latex: 'A^{-1} = \\frac{1}{ad - bc}\\begin{pmatrix}d & -b\\\\-c & a\\end{pmatrix}', description: 'Inverse exists if and only if det(A) = ad − bc ≠ 0.', variables: 'a, b, c, d matrix entries', example: 'det([[1,2],[3,4]]) = −2', mode: 'matrix' },
  { id: 'heron', name: "Heron's Formula", category: 'Geometry', latex: 'A = \\sqrt{s(s-a)(s-b)(s-c)}, \\quad s = \\frac{a+b+c}{2}', description: 'Triangle area from its three side lengths.', variables: 'a, b, c sides; s semi-perimeter', example: '3-4-5 triangle: s=6 ⇒ A=6', mode: 'geometry' },
  { id: 'sphere-vol', name: 'Sphere Volume & Surface Area', category: 'Mensuration', latex: 'V = \\frac{4}{3}\\pi r^3, \\quad A = 4\\pi r^2', description: 'Volume and total surface area of a sphere.', variables: 'r radius', example: 'r=3 ⇒ V=36π ≈ 113.10', mode: 'geometry' },
  { id: 'euler', name: "Euler's Formula", category: 'Algebra', latex: 'e^{i\\theta} = \\cos\\theta + i\\sin\\theta', description: 'Links complex exponentials to trigonometry.', variables: 'θ angle in radians', example: 'e^(iπ) + 1 = 0', mode: 'complex' },
  { id: 'stddev', name: 'Sample Standard Deviation', category: 'Statistics', latex: 's = \\sqrt{\\frac{1}{n-1}\\sum_{i=1}^{n}(x_i - \\bar{x})^2}', description: 'Measures dispersion around the sample mean.', variables: 'xᵢ values, x̄ mean, n count', example: '[2,4,6]: mean=4, s=2', mode: 'statistics' },
  { id: 'pearson', name: 'Pearson Correlation (r)', category: 'Statistics', latex: 'r = \\frac{\\sum (x_i - \\bar{x})(y_i - \\bar{y})}{\\sqrt{\\sum(x_i-\\bar{x})^2\\sum(y_i-\\bar{y})^2}}', description: 'Linear correlation between two paired datasets (−1 to +1).', variables: 'xᵢ, yᵢ paired observations', example: 'r = +1 means perfect positive line', mode: 'statistics' },
  { id: 'bayes', name: "Bayes' Theorem", category: 'Probability', latex: 'P(A|B) = \\frac{P(B|A)\\,P(A)}{P(B)}', description: 'Updates probability of event A given evidence B.', variables: 'P(A) prior, P(B|A) likelihood', example: 'Diagnostic test posterior probability', mode: 'probability' },
  { id: 'binom', name: 'Binomial Distribution', category: 'Probability', latex: 'P(X=k) = \\binom{n}{k} p^k (1-p)^{n-k}', description: 'Probability of k successes in n independent Bernoulli trials.', variables: 'n trials, k successes, p probability', example: 'n=4, k=2, p=0.5 ⇒ 0.375', mode: 'probability' },
  { id: 'ohm', name: "Ohm's Law", category: 'Electrical Engineering', latex: 'V = I\\,R, \\quad P = V\\,I', description: 'Relates voltage, current, resistance, and power.', variables: 'V volts, I amperes, R ohms, P watts', example: 'I=2A, R=10Ω ⇒ V=20V, P=40W', mode: 'engineering' },
  { id: 'kin-e', name: 'Kinetic Energy', category: 'Physics', latex: 'K = \\frac{1}{2}mv^2', description: 'Translational kinetic energy of a moving body.', variables: 'm mass (kg), v speed (m/s)', example: 'm=2kg, v=5m/s ⇒ K=25 J', mode: 'engineering' },
  { id: 'ideal-gas', name: 'Ideal Gas Law', category: 'Chemistry', latex: 'PV = nRT', description: 'Equation of state for a hypothetical ideal gas.', variables: 'P Pa, V m³, n mol, R=8.314, T K', example: '1 mol at 273.15K, 1 atm ≈ 22.4 L', mode: 'engineering' },
  { id: 'torque', name: 'Torque Formula', category: 'Mechanical Engineering', latex: '\\tau = r\\,F\\sin\\theta', description: 'Rotational force produced by force F at lever arm r.', variables: 'r (m), F (N), θ angle', example: 'r=0.5m, F=40N, θ=90° ⇒ 20 N·m', mode: 'engineering' },
  { id: 'shannon', name: 'Binary Bit Count', category: 'Computer Science', latex: 'N = 2^b', description: 'Distinct unsigned states representable by b binary bits.', variables: 'b bits (8, 16, 32, 64)', example: '8 bits ⇒ 256 states (0–255)', mode: 'programmer' },
  { id: 'emi', name: 'Loan EMI Formula', category: 'Finance', latex: '\\text{EMI} = P\\,\\frac{r(1+r)^n}{(1+r)^n - 1}', description: 'Equal monthly installment for an amortizing loan.', variables: 'P principal, r monthly rate, n months', example: '$10,000 at 12%/yr for 12 mo ≈ $888.49', mode: 'financial' },
  { id: 'compound', name: 'Compound Interest', category: 'Finance', latex: 'A = P\\left(1 + \\frac{r}{n}\\right)^{nt}', description: 'Future value with periodic compounding.', variables: 'P principal, r rate, n freq/yr, t years', example: '$1,000 at 10% compounded annually for 2 yrs = $1,210', mode: 'financial' },
  { id: 'cagr', name: 'CAGR', category: 'Finance', latex: '\\text{CAGR} = \\left(\\frac{V_f}{V_i}\\right)^{1/t} - 1', description: 'Compound annual growth rate over t years.', variables: 'Vᵢ initial, Vf final, t years', example: '100 → 200 in 5 yrs ≈ 14.87%', mode: 'financial' },
];
