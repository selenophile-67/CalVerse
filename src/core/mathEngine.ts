import type { AngleMode, CalcStep, CustomFunction } from '../types';

export type TokenType =
  | 'NUMBER'
  | 'IDENT'
  | 'OPERATOR'
  | 'LPAREN'
  | 'RPAREN'
  | 'COMMA';

export interface Token {
  type: TokenType;
  value: string;
  pos: number;
}

export interface EvalOptions {
  angleMode?: AngleMode;
  variables?: Record<string, number>;
  ans?: number;
  customFunctions?: CustomFunction[];
  precision?: number;
  captureSteps?: boolean;
}

export interface EvalResult {
  ok: boolean;
  value?: number;
  formatted?: string;
  error?: string;
  steps?: CalcStep[];
  ast?: ASTNode;
}

export type ASTNode =
  | { type: 'number'; value: number }
  | { type: 'variable'; name: string }
  | { type: 'unary'; op: string; arg: ASTNode }
  | { type: 'postfix'; op: string; arg: ASTNode }
  | { type: 'binary'; op: string; left: ASTNode; right: ASTNode }
  | { type: 'call'; name: string; args: ASTNode[] };

export const MATH_CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  π: Math.PI,
  e: Math.E,
  phi: (1 + Math.sqrt(5)) / 2,
  φ: (1 + Math.sqrt(5)) / 2,
  tau: Math.PI * 2,
  c: 299792458,
  h: 6.62607015e-34,
  G: 6.6743e-11,
  NA: 6.02214076e23,
  kB: 1.380649e-23,
  R: 8.314462618,
  qe: 1.602176634e-19,
  me: 9.1093837015e-31,
  mp: 1.67262192369e-27,
  g0: 9.80665,
};

const KNOWN_FUNCTIONS = new Set([
  'sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'cosec',
  'asin', 'acos', 'atan', 'acot', 'asec', 'acsc', 'acosec',
  'sinh', 'cosh', 'tanh', 'coth', 'sech', 'csch', 'cosech',
  'asinh', 'acosh', 'atanh', 'acoth', 'asech', 'acsch', 'acosech',
  'log', 'log10', 'ln', 'log2', 'logb',
  'sqrt', 'cbrt', 'nthroot', 'exp', 'pow',
  'abs', 'floor', 'ceil', 'round', 'sign', 'sgn', 'trunc',
  'fact', 'factorial', 'nPr', 'perm', 'nCr', 'comb',
  'gcd', 'hcf', 'lcm', 'mod', 'min', 'max', 'rand',
  'atan2', 'hypot', 'deg', 'rad',
]);

export function normalizeExpression(raw: string): string {
  return raw
    .replace(/×/g, '*')
    .replace(/·/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/–/g, '-')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/√\(/g, 'sqrt(')
    .replace(/√(\d+(\.\d+)?)/g, 'sqrt($1)')
    .replace(/∛\(/g, 'cbrt(')
    .replace(/π/g, 'pi')
    .replace(/φ/g, 'phi')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/≠/g, '!=')
    .replace(/mod/gi, 'mod')
    .trim();
}

export function tokenize(input: string): Token[] {
  const s = normalizeExpression(input);
  const tokens: Token[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Number (including scientific notation like 1.5e-3)
    if (/\d/.test(ch) || (ch === '.' && /\d/.test(s[i + 1] ?? ''))) {
      const start = i;
      let hasDot = false;
      while (i < s.length && (/\d/.test(s[i]) || (s[i] === '.' && !hasDot))) {
        if (s[i] === '.') hasDot = true;
        i++;
      }
      if ((s[i] === 'e' || s[i] === 'E') && /[+\-\d]/.test(s[i + 1] ?? '')) {
        i++;
        if (s[i] === '+' || s[i] === '-') i++;
        if (!/\d/.test(s[i] ?? '')) {
          throw new Error(`Invalid scientific notation at position ${start + 1}`);
        }
        while (i < s.length && /\d/.test(s[i])) i++;
      }
      tokens.push({ type: 'NUMBER', value: s.slice(start, i), pos: start });
      continue;
    }

    // Identifier (function / constant / variable)
    if (/[a-zA-Z_]/.test(ch)) {
      const start = i;
      while (i < s.length && /[a-zA-Z0-9_]/.test(s[i])) i++;
      const ident = s.slice(start, i);
      tokens.push({ type: 'IDENT', value: ident, pos: start });
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'LPAREN', value: '(', pos: i });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'RPAREN', value: ')', pos: i });
      i++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'COMMA', value: ',', pos: i });
      i++;
      continue;
    }
    if ('+-*/^%!'.includes(ch)) {
      tokens.push({ type: 'OPERATOR', value: ch, pos: i });
      i++;
      continue;
    }

    throw new Error(`Unexpected character "${ch}" at position ${i + 1}`);
  }

  return insertImplicitMultiplication(tokens);
}

function isValueEnd(t: Token): boolean {
  return (
    t.type === 'NUMBER' ||
    t.type === 'RPAREN' ||
    t.type === 'IDENT' ||
    (t.type === 'OPERATOR' && (t.value === '!' || t.value === '%'))
  );
}

function isValueStart(t: Token): boolean {
  return t.type === 'NUMBER' || t.type === 'LPAREN' || t.type === 'IDENT';
}

function insertImplicitMultiplication(tokens: Token[]): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const prev = out[out.length - 1];
    const curr = tokens[i];
    if (prev && isValueEnd(prev) && isValueStart(curr)) {
      // Do not insert * between a known function name and '('
      const prevIsFn =
        prev.type === 'IDENT' &&
        (KNOWN_FUNCTIONS.has(prev.value) ||
          KNOWN_FUNCTIONS.has(prev.value.toLowerCase()) ||
          // Allow single-letter custom functions only if followed by '(' (handled in parser)
          (curr.type === 'LPAREN' && prev.value.length === 1 && !['x', 'y', 't', 'e'].includes(prev.value)));
      if (!prevIsFn || curr.type !== 'LPAREN') {
        // Also avoid multiplying `x` with `(` when user types f(x) vs x(x+1)
        const skip =
          prev.type === 'IDENT' &&
          curr.type === 'LPAREN' &&
          !['x', 'y', 'z', 't', 'a', 'b', 'c', 'd', 'k', 'm', 'n', 'r', 'pi', 'e', 'phi'].includes(prev.value) &&
          prev.value !== 'ANS';
        if (!skip) {
          out.push({ type: 'OPERATOR', value: '*', pos: curr.pos });
        }
      }
    }
    out.push(curr);
  }
  return out;
}

// Recursive descent parser for clean AST + proper precedence + step tracking
export function parseExpression(input: string): ASTNode {
  const tokens = tokenize(input);
  if (tokens.length === 0) {
    throw new Error('Expression is empty');
  }
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseAddSub(): ASTNode {
    let left = parseMulDiv();
    while (peek()?.type === 'OPERATOR' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value;
      const right = parseMulDiv();
      left = { type: 'binary', op, left, right };
    }
    return left;
  }

  function parseMulDiv(): ASTNode {
    let left = parseUnary();
    while (
      (peek()?.type === 'OPERATOR' && (peek().value === '*' || peek().value === '/')) ||
      (peek()?.type === 'IDENT' && peek().value.toLowerCase() === 'mod')
    ) {
      const tok = consume();
      const op = tok.type === 'IDENT' ? 'mod' : tok.value;
      const right = parseUnary();
      left = { type: 'binary', op, left, right };
    }
    return left;
  }

  function parseUnary(): ASTNode {
    if (peek()?.type === 'OPERATOR' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value;
      const arg = parseUnary();
      return { type: 'unary', op, arg };
    }
    return parsePower();
  }

  function parsePower(): ASTNode {
    let base = parsePostfix();
    if (peek()?.type === 'OPERATOR' && peek().value === '^') {
      consume();
      // Right-associative: 2^3^2 = 2^(3^2), and -2^2 = -(2^2) handled above
      const exponent = parseUnary();
      base = { type: 'binary', op: '^', left: base, right: exponent };
    }
    return base;
  }

  function parsePostfix(): ASTNode {
    let node = parsePrimary();
    while (peek()?.type === 'OPERATOR' && (peek().value === '!' || peek().value === '%')) {
      const op = consume().value;
      node = { type: 'postfix', op, arg: node };
    }
    return node;
  }

  function parsePrimary(): ASTNode {
    const tok = peek();
    if (!tok) {
      throw new Error('Unexpected end of expression');
    }

    if (tok.type === 'NUMBER') {
      consume();
      const value = Number(tok.value);
      if (!Number.isFinite(value)) throw new Error(`Invalid number: ${tok.value}`);
      return { type: 'number', value };
    }

    if (tok.type === 'LPAREN') {
      consume();
      const expr = parseAddSub();
      if (peek()?.type !== 'RPAREN') {
        throw new Error('Unmatched opening parenthesis "("');
      }
      consume();
      return expr;
    }

    if (tok.type === 'IDENT') {
      consume();
      if (peek()?.type === 'LPAREN') {
        consume();
        const args: ASTNode[] = [];
        if (peek()?.type !== 'RPAREN') {
          args.push(parseAddSub());
          while (peek()?.type === 'COMMA') {
            consume();
            args.push(parseAddSub());
          }
        }
        if (peek()?.type !== 'RPAREN') {
          throw new Error(`Missing closing parenthesis for function "${tok.value}"`);
        }
        consume();
        return { type: 'call', name: tok.value, args };
      }
      return { type: 'variable', name: tok.value };
    }

    if (tok.type === 'RPAREN') {
      throw new Error('Unmatched closing parenthesis ")"');
    }
    throw new Error(`Unexpected token "${tok.value}"`);
  }

  const ast = parseAddSub();
  if (pos < tokens.length) {
    throw new Error(`Unexpected token "${tokens[pos].value}" at position ${tokens[pos].pos + 1}`);
  }
  return ast;
}

export function factorial(n: number): number {
  if (!Number.isFinite(n)) throw new Error('Factorial input must be finite');
  if (n < 0) throw new Error('Factorial is undefined for negative numbers');
  if (n > 170) throw new Error('Factorial overflow (max 170)');
  if (Math.abs(n - Math.round(n)) < 1e-12) {
    const k = Math.round(n);
    let res = 1;
    for (let i = 2; i <= k; i++) res *= i;
    return res;
  }
  // Lanczos approximation for gamma(n+1)
  return gamma(n + 1);
}

function gamma(z: number): number {
  const p = [
    676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012,
    9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
  z -= 1;
  let x = 0.99999999999980993;
  for (let i = 0; i < p.length; i++) x += p[i] / (z + i + 1);
  const t = z + p.length - 0.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
}

export function gcdNumber(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

export function lcmNumber(a: number, b: number): number {
  const x = Math.abs(Math.round(a));
  const y = Math.abs(Math.round(b));
  if (x === 0 || y === 0) return 0;
  return (x / gcdNumber(x, y)) * y;
}

function toRad(v: number, mode: AngleMode): number {
  if (mode === 'DEG') return (v * Math.PI) / 180;
  if (mode === 'GRAD') return (v * Math.PI) / 200;
  return v;
}

function fromRad(v: number, mode: AngleMode): number {
  if (mode === 'DEG') return (v * 180) / Math.PI;
  if (mode === 'GRAD') return (v * 200) / Math.PI;
  return v;
}

function cleanZero(v: number): number {
  if (Math.abs(v) < 1e-14) return 0;
  if (Number.isFinite(v) && Math.abs(v) < 1e15) {
    const rounded = Number(v.toPrecision(14));
    if (Math.abs(rounded - v) < 1e-12 * Math.max(1, Math.abs(v))) return rounded;
  }
  return v;
}

export function evalAST(
  node: ASTNode,
  opts: EvalOptions = {},
  depth = 0,
  steps?: CalcStep[]
): number {
  if (depth > 64) throw new Error('Maximum recursion depth exceeded');
  const angleMode = opts.angleMode ?? 'DEG';
  const vars = opts.variables ?? {};

  switch (node.type) {
    case 'number':
      return node.value;

    case 'variable': {
      const n = node.name;
      if (n === 'ANS' || n === 'ans') {
        if (opts.ans === undefined) return 0;
        return opts.ans;
      }
      if (n in vars) return vars[n];
      if (n in MATH_CONSTANTS) return MATH_CONSTANTS[n];
      if (n.toLowerCase() in MATH_CONSTANTS) return MATH_CONSTANTS[n.toLowerCase()];
      throw new Error(`Unknown identifier "${n}"`);
    }

    case 'unary': {
      const v = evalAST(node.arg, opts, depth + 1, steps);
      return node.op === '-' ? -v : v;
    }

    case 'postfix': {
      const v = evalAST(node.arg, opts, depth + 1, steps);
      if (node.op === '!') {
        const res = factorial(v);
        steps?.push({ title: 'Factorial', expression: `${formatNumber(v)}! = ${formatNumber(res)}` });
        return res;
      }
      if (node.op === '%') {
        const res = v / 100;
        steps?.push({ title: 'Percentage', expression: `${formatNumber(v)}% = ${formatNumber(res)}` });
        return res;
      }
      throw new Error(`Unknown postfix operator "${node.op}"`);
    }

    case 'binary': {
      const l = evalAST(node.left, opts, depth + 1, steps);
      const r = evalAST(node.right, opts, depth + 1, steps);
      let res: number;
      let label = '';
      switch (node.op) {
        case '+':
          res = cleanZero(l + r);
          label = 'Addition';
          break;
        case '-':
          res = cleanZero(l - r);
          label = 'Subtraction';
          break;
        case '*':
          res = cleanZero(l * r);
          label = 'Multiplication';
          break;
        case '/':
          if (r === 0) throw new Error('Division by zero is undefined');
          res = cleanZero(l / r);
          label = 'Division';
          break;
        case 'mod':
          if (r === 0) throw new Error('Modulus by zero is undefined');
          res = cleanZero(((l % r) + r) % r);
          label = 'Modulus';
          break;
        case '^':
          if (l < 0 && !Number.isInteger(r)) {
            throw new Error('Negative base with fractional exponent yields a complex number');
          }
          res = cleanZero(Math.pow(l, r));
          label = 'Exponentiation';
          break;
        default:
          throw new Error(`Unknown operator "${node.op}"`);
      }
      if (!Number.isFinite(res)) {
        throw new Error('Result overflowed or is undefined');
      }
      steps?.push({
        title: label,
        expression: `${formatNumber(l)} ${node.op === '*' ? '×' : node.op === '/' ? '÷' : node.op} ${formatNumber(r)} = ${formatNumber(res)}`,
      });
      return res;
    }

    case 'call': {
      const fnName = node.name;
      const lower = fnName.toLowerCase();

      // Check user-defined custom functions first
      const custom = opts.customFunctions?.find((f) => f.name === fnName);
      if (custom) {
        if (node.args.length !== 1) throw new Error(`Function "${fnName}" expects 1 argument`);
        const argVal = evalAST(node.args[0], opts, depth + 1, steps);
        const bodyAst = parseExpression(custom.body);
        return evalAST(
          bodyAst,
          { ...opts, variables: { ...vars, [custom.param]: argVal } },
          depth + 1,
          steps
        );
      }

      const args = node.args.map((a) => evalAST(a, opts, depth + 1, steps));
      const requireArgs = (n: number) => {
        if (args.length !== n) throw new Error(`"${fnName}" expects ${n} argument${n === 1 ? '' : 's'}, got ${args.length}`);
      };

      let res: number;
      switch (lower) {
        case 'sin': requireArgs(1); res = cleanZero(Math.sin(toRad(args[0], angleMode))); break;
        case 'cos': requireArgs(1); res = cleanZero(Math.cos(toRad(args[0], angleMode))); break;
        case 'tan': {
          requireArgs(1);
          const rad = toRad(args[0], angleMode);
          if (Math.abs(Math.cos(rad)) < 1e-14) throw new Error('Tangent is undefined at odd multiples of 90°');
          res = cleanZero(Math.tan(rad));
          break;
        }
        case 'cot': {
          requireArgs(1);
          const s = Math.sin(toRad(args[0], angleMode));
          if (Math.abs(s) < 1e-14) throw new Error('Cotangent is undefined at multiples of 180°');
          res = cleanZero(Math.cos(toRad(args[0], angleMode)) / s);
          break;
        }
        case 'sec': {
          requireArgs(1);
          const c = Math.cos(toRad(args[0], angleMode));
          if (Math.abs(c) < 1e-14) throw new Error('Secant is undefined at odd multiples of 90°');
          res = cleanZero(1 / c);
          break;
        }
        case 'csc':
        case 'cosec': {
          requireArgs(1);
          const s = Math.sin(toRad(args[0], angleMode));
          if (Math.abs(s) < 1e-14) throw new Error('Cosecant is undefined at multiples of 180°');
          res = cleanZero(1 / s);
          break;
        }
        case 'asin':
          requireArgs(1);
          if (args[0] < -1 || args[0] > 1) throw new Error('asin domain is [-1, 1]');
          res = cleanZero(fromRad(Math.asin(args[0]), angleMode));
          break;
        case 'acos':
          requireArgs(1);
          if (args[0] < -1 || args[0] > 1) throw new Error('acos domain is [-1, 1]');
          res = cleanZero(fromRad(Math.acos(args[0]), angleMode));
          break;
        case 'atan':
          requireArgs(1);
          res = cleanZero(fromRad(Math.atan(args[0]), angleMode));
          break;
        case 'acot':
          requireArgs(1);
          res = cleanZero(fromRad(Math.atan(1 / args[0]), angleMode));
          break;
        case 'asec':
          requireArgs(1);
          if (Math.abs(args[0]) < 1) throw new Error('asec domain is |x| ≥ 1');
          res = cleanZero(fromRad(Math.acos(1 / args[0]), angleMode));
          break;
        case 'acsc':
        case 'acosec':
          requireArgs(1);
          if (Math.abs(args[0]) < 1) throw new Error('acsc domain is |x| ≥ 1');
          res = cleanZero(fromRad(Math.asin(1 / args[0]), angleMode));
          break;
        case 'sinh': requireArgs(1); res = cleanZero(Math.sinh(args[0])); break;
        case 'cosh': requireArgs(1); res = cleanZero(Math.cosh(args[0])); break;
        case 'tanh': requireArgs(1); res = cleanZero(Math.tanh(args[0])); break;
        case 'coth':
          requireArgs(1);
          if (args[0] === 0) throw new Error('coth(0) is undefined');
          res = cleanZero(Math.cosh(args[0]) / Math.sinh(args[0]));
          break;
        case 'sech': requireArgs(1); res = cleanZero(1 / Math.cosh(args[0])); break;
        case 'csch':
        case 'cosech':
          requireArgs(1);
          if (args[0] === 0) throw new Error('csch(0) is undefined');
          res = cleanZero(1 / Math.sinh(args[0]));
          break;
        case 'asinh': requireArgs(1); res = cleanZero(Math.asinh(args[0])); break;
        case 'acosh':
          requireArgs(1);
          if (args[0] < 1) throw new Error('acosh domain is x ≥ 1');
          res = cleanZero(Math.acosh(args[0]));
          break;
        case 'atanh':
          requireArgs(1);
          if (args[0] <= -1 || args[0] >= 1) throw new Error('atanh domain is (-1, 1)');
          res = cleanZero(Math.atanh(args[0]));
          break;
        case 'acoth':
          requireArgs(1);
          if (Math.abs(args[0]) <= 1) throw new Error('acoth domain is |x| > 1');
          res = cleanZero(0.5 * Math.log((args[0] + 1) / (args[0] - 1)));
          break;
        case 'asech':
          requireArgs(1);
          if (args[0] <= 0 || args[0] > 1) throw new Error('asech domain is (0, 1]');
          res = cleanZero(Math.acosh(1 / args[0]));
          break;
        case 'acsch':
        case 'acosech':
          requireArgs(1);
          if (args[0] === 0) throw new Error('acsch(0) is undefined');
          res = cleanZero(Math.asinh(1 / args[0]));
          break;
        case 'log':
        case 'log10':
          if (args.length === 2) {
            if (args[0] <= 0 || args[1] <= 0 || args[1] === 1) throw new Error('Invalid logarithm domain');
            res = cleanZero(Math.log(args[0]) / Math.log(args[1]));
          } else {
            requireArgs(1);
            if (args[0] <= 0) throw new Error('Logarithm domain is x > 0');
            res = cleanZero(Math.log10(args[0]));
          }
          break;
        case 'ln':
          requireArgs(1);
          if (args[0] <= 0) throw new Error('Natural logarithm domain is x > 0');
          res = cleanZero(Math.log(args[0]));
          break;
        case 'log2':
          requireArgs(1);
          if (args[0] <= 0) throw new Error('Binary logarithm domain is x > 0');
          res = cleanZero(Math.log2(args[0]));
          break;
        case 'logb':
          requireArgs(2);
          if (args[0] <= 0 || args[1] <= 0 || args[1] === 1) throw new Error('Invalid logarithm base or value');
          res = cleanZero(Math.log(args[0]) / Math.log(args[1]));
          break;
        case 'sqrt':
          requireArgs(1);
          if (args[0] < 0) throw new Error('Square root of negative number is undefined in ℝ');
          res = cleanZero(Math.sqrt(args[0]));
          break;
        case 'cbrt': requireArgs(1); res = cleanZero(Math.cbrt(args[0])); break;
        case 'nthroot':
          requireArgs(2);
          if (args[1] === 0) throw new Error('Root degree cannot be zero');
          if (args[0] < 0 && args[1] % 2 === 0) throw new Error('Even root of negative number is undefined in ℝ');
          res = args[0] < 0 ? -Math.pow(-args[0], 1 / args[1]) : Math.pow(args[0], 1 / args[1]);
          res = cleanZero(res);
          break;
        case 'exp': requireArgs(1); res = cleanZero(Math.exp(args[0])); break;
        case 'pow': requireArgs(2); res = cleanZero(Math.pow(args[0], args[1])); break;
        case 'abs': requireArgs(1); res = Math.abs(args[0]); break;
        case 'floor': requireArgs(1); res = Math.floor(args[0]); break;
        case 'ceil': requireArgs(1); res = Math.ceil(args[0]); break;
        case 'round': requireArgs(1); res = Math.round(args[0]); break;
        case 'trunc': requireArgs(1); res = Math.trunc(args[0]); break;
        case 'sign':
        case 'sgn': requireArgs(1); res = Math.sign(args[0]); break;
        case 'rand': res = Math.random(); break;
        case 'fact':
        case 'factorial': requireArgs(1); res = factorial(args[0]); break;
        case 'npr':
        case 'perm': {
          requireArgs(2);
          const n = Math.round(args[0]);
          const r = Math.round(args[1]);
          if (n < 0 || r < 0 || r > n) throw new Error('nPr requires 0 ≤ r ≤ n');
          res = factorial(n) / factorial(n - r);
          break;
        }
        case 'ncr':
        case 'comb': {
          requireArgs(2);
          const n = Math.round(args[0]);
          const r = Math.round(args[1]);
          if (n < 0 || r < 0 || r > n) throw new Error('nCr requires 0 ≤ r ≤ n');
          res = Math.round(factorial(n) / (factorial(r) * factorial(n - r)));
          break;
        }
        case 'gcd':
        case 'hcf':
          if (args.length < 2) throw new Error('gcd requires at least 2 arguments');
          res = args.reduce((a, b) => gcdNumber(a, b));
          break;
        case 'lcm':
          if (args.length < 2) throw new Error('lcm requires at least 2 arguments');
          res = args.reduce((a, b) => lcmNumber(a, b));
          break;
        case 'mod':
          requireArgs(2);
          if (args[1] === 0) throw new Error('Modulus by zero is undefined');
          res = cleanZero(((args[0] % args[1]) + args[1]) % args[1]);
          break;
        case 'min':
          if (args.length === 0) throw new Error('min requires at least 1 argument');
          res = Math.min(...args);
          break;
        case 'max':
          if (args.length === 0) throw new Error('max requires at least 1 argument');
          res = Math.max(...args);
          break;
        case 'atan2': requireArgs(2); res = cleanZero(fromRad(Math.atan2(args[0], args[1]), angleMode)); break;
        case 'hypot': res = Math.hypot(...args); break;
        case 'deg': requireArgs(1); res = (args[0] * 180) / Math.PI; break;
        case 'rad': requireArgs(1); res = (args[0] * Math.PI) / 180; break;
        default:
          throw new Error(`Unknown function "${fnName}"`);
      }

      if (!Number.isFinite(res)) throw new Error('Result is not a finite number');
      steps?.push({
        title: `Evaluate ${fnName}`,
        expression: `${fnName}(${args.map((a) => formatNumber(a)).join(', ')}) = ${formatNumber(res)}`,
      });
      return res;
    }
  }
}

export function formatNumber(
  value: number,
  precision = 10,
  mode: 'standard' | 'scientific' | 'engineering' = 'standard'
): string {
  if (!Number.isFinite(value)) {
    if (Number.isNaN(value)) return 'NaN';
    return value > 0 ? '∞' : '-∞';
  }
  const v = Math.abs(value) < 1e-14 ? 0 : value;
  if (v === 0) return '0';

  if (mode === 'scientific') {
    return v.toExponential(Math.min(Math.max(precision - 1, 1), 12)).replace(/\.?0+e/, 'e');
  }

  if (mode === 'engineering') {
    const exp = Math.floor(Math.log10(Math.abs(v)));
    const engExp = Math.floor(exp / 3) * 3;
    const mantissa = v / Math.pow(10, engExp);
    const mStr = Number(mantissa.toPrecision(Math.min(precision, 12))).toString();
    return `${mStr} × 10^${engExp}`;
  }

  if (Math.abs(v) >= 1e12 || (Math.abs(v) > 0 && Math.abs(v) < 1e-7)) {
    return v.toExponential(Math.min(Math.max(precision - 1, 2), 10)).replace(/\.?0+e/, 'e');
  }

  const p = Math.min(Math.max(precision, 1), 14);
  const rounded = Number(v.toPrecision(p));
  return rounded.toString();
}

export function toExactFraction(value: number, maxDenom = 10000): { num: number; den: number } | null {
  if (!Number.isFinite(value) || Math.abs(value) > 1e8) return null;
  const sign = value < 0 ? -1 : 1;
  let x = Math.abs(value);
  if (Math.abs(x - Math.round(x)) < 1e-10) {
    return { num: sign * Math.round(x), den: 1 };
  }
  let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
  let b = x;
  for (let i = 0; i < 40; i++) {
    const a = Math.floor(b);
    const h = a * h1 + h2;
    const k = a * k1 + k2;
    if (k > maxDenom) break;
    h2 = h1; h1 = h;
    k2 = k1; k1 = k;
    if (Math.abs(x - h1 / k1) < 1e-9) {
      return { num: sign * h1, den: k1 };
    }
    const diff = b - a;
    if (diff < 1e-12) break;
    b = 1 / diff;
  }
  if (k1 > 1 && Math.abs(x - h1 / k1) < 1e-6) {
    return { num: sign * h1, den: k1 };
  }
  return null;
}

export function evaluateExpression(input: string, opts: EvalOptions = {}): EvalResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter a mathematical expression' };
  }
  try {
    const ast = parseExpression(trimmed);
    const steps: CalcStep[] = [];
    if (opts.captureSteps) {
      steps.push({ title: 'Original Expression', expression: trimmed });
    }
    const value = evalAST(ast, opts, 0, opts.captureSteps ? steps : undefined);
    const formatted = formatNumber(value, opts.precision ?? 10);
    if (opts.captureSteps) {
      steps.push({ title: 'Final Result', expression: formatted });
    }
    return { ok: true, value, formatted, steps, ast };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid expression' };
  }
}

export function compileFunction(
  expr: string,
  param = 'x',
  opts: Omit<EvalOptions, 'variables'> = {}
): (x: number, extraVars?: Record<string, number>) => number {
  const ast = parseExpression(expr);
  return (x: number, extraVars?: Record<string, number>) => {
    try {
      return evalAST(ast, {
        ...opts,
        variables: { ...(extraVars ?? {}), [param]: x },
      });
    } catch {
      return NaN;
    }
  };
}
