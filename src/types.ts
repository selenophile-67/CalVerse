export type AngleMode = 'DEG' | 'RAD' | 'GRAD';

export type CalcModeId =
  | 'dashboard'
  | 'standard'
  | 'scientific'
  | 'graphing'
  | 'programmer'
  | 'solver'
  | 'matrix'
  | 'calculus'
  | 'statistics'
  | 'probability'
  | 'complex'
  | 'fraction'
  | 'geometry'
  | 'number-theory'
  | 'converter'
  | 'financial'
  | 'datetime'
  | 'engineering'
  | 'health'
  | 'formulas'
  | 'notebooks';

export type ThemeId =
  | 'light'
  | 'dark'
  | 'amoled'
  | 'glass'
  | 'minimal'
  | 'midnight'
  | 'system';

export interface AppSettings {
  theme: ThemeId;
  accentColor: string;
  fontSize: 'sm' | 'md' | 'lg';
  buttonSize: 'compact' | 'default' | 'large';
  displaySize: 'md' | 'lg' | 'xl';
  precision: number;
  numberFormat: 'standard' | 'scientific' | 'engineering';
  angleMode: AngleMode;
  defaultMode: CalcModeId;
  currency: string;
  reduceMotion: boolean;
  soundEffects: boolean;
  recordHistory: boolean;
  sidebarCollapsed: boolean;
}

export interface HistoryEntry {
  id: string;
  mode: CalcModeId;
  modeLabel: string;
  expression: string;
  result: string;
  timestamp: number;
  bookmarked?: boolean;
}

export interface MemoryItem {
  id: string;
  value: number;
  label?: string;
  timestamp: number;
}

export interface CustomFunction {
  id: string;
  name: string;
  param: string;
  body: string;
}

export interface NotebookBlock {
  id: string;
  type: 'note' | 'expression' | 'formula' | 'graph-ref';
  title?: string;
  content: string;
  result?: string;
  latex?: string;
}

export interface Notebook {
  id: string;
  title: string;
  section: string;
  blocks: NotebookBlock[];
  updatedAt: number;
}

export interface CalcStep {
  title: string;
  expression: string;
  explanation?: string;
  latex?: string;
}

export interface CalcModeMeta {
  id: CalcModeId;
  label: string;
  shortLabel: string;
  category: 'Core' | 'Advanced Math' | 'Science & Dev' | 'Everyday' | 'Workspace';
  description: string;
  shortcut?: string;
}

export const CALCULATOR_MODES: CalcModeMeta[] = [
  { id: 'standard', label: 'Standard Calculator', shortLabel: 'Standard', category: 'Core', description: 'Everyday arithmetic, percentages, memory, and undo/redo.', shortcut: 'Alt+1' },
  { id: 'scientific', label: 'Scientific Calculator', shortLabel: 'Scientific', category: 'Core', description: 'Trigonometry, logarithms, combinatorics, and constants.', shortcut: 'Alt+2' },
  { id: 'graphing', label: 'Graphing Calculator', shortLabel: 'Graphing', category: 'Core', description: 'Interactive 2D plots, sliders, roots, tangents, and integrals.', shortcut: 'Alt+3' },
  { id: 'programmer', label: 'Programmer Calculator', shortLabel: 'Programmer', category: 'Science & Dev', description: '64-bit BigInt bases, bitwise ops, bit editor, IEEE 754, IPv4.', shortcut: 'Alt+4' },
  { id: 'solver', label: 'Equation Solver', shortLabel: 'Equation Solver', category: 'Advanced Math', description: 'Linear, quadratic, cubic, systems, nonlinear, and inequalities.', shortcut: 'Alt+5' },
  { id: 'matrix', label: 'Matrix Calculator', shortLabel: 'Matrix', category: 'Advanced Math', description: 'Determinants, inverses, RREF, LU, eigenvalues, and steps.', shortcut: 'Alt+6' },
  { id: 'calculus', label: 'Calculus Calculator', shortLabel: 'Calculus', category: 'Advanced Math', description: 'Derivatives, integrals, limits, Taylor series, and analysis.' },
  { id: 'statistics', label: 'Statistical Calculator', shortLabel: 'Statistics', category: 'Advanced Math', description: 'Descriptive stats, regression, outliers, and charts.' },
  { id: 'probability', label: 'Probability Calculator', shortLabel: 'Probability', category: 'Advanced Math', description: 'Distributions, Bayes theorem, and Monte Carlo simulations.' },
  { id: 'complex', label: 'Complex Number Calculator', shortLabel: 'Complex', category: 'Advanced Math', description: 'Rectangular/polar math, De Moivre, and Argand diagram.' },
  { id: 'fraction', label: 'Fraction Calculator', shortLabel: 'Fractions', category: 'Core', description: 'Exact integer fractions, mixed numbers, and steps.' },
  { id: 'geometry', label: 'Geometry & Mensuration', shortLabel: 'Geometry', category: 'Science & Dev', description: '2D/3D shapes with SVG diagrams and coordinate geometry.' },
  { id: 'number-theory', label: 'Number Theory', shortLabel: 'Number Theory', category: 'Advanced Math', description: 'Primes, GCD/LCM, modular math, Euclidean, and sequences.' },
  { id: 'converter', label: 'Unit Converter', shortLabel: 'Unit Converter', category: 'Everyday', description: '28 categories with bidirectional conversion and currency.' },
  { id: 'financial', label: 'Financial Calculator', shortLabel: 'Financial', category: 'Everyday', description: 'EMI, loans, SIP, CAGR, GST, inflation, and amortization.' },
  { id: 'datetime', label: 'Date & Time', shortLabel: 'Date & Time', category: 'Everyday', description: 'Age, differences, working days, time zones, and timers.' },
  { id: 'engineering', label: 'Engineering & Physics', shortLabel: 'Engineering', category: 'Science & Dev', description: 'Circuits, mechanics, thermo, optics, chemistry, and logic.' },
  { id: 'health', label: 'Health & Lifestyle', shortLabel: 'Health', category: 'Everyday', description: 'BMI, BMR, calories, body fat, pace, and sleep estimates.' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  accentColor: '#0284c7',
  fontSize: 'md',
  buttonSize: 'default',
  displaySize: 'lg',
  precision: 10,
  numberFormat: 'standard',
  angleMode: 'DEG',
  defaultMode: 'dashboard',
  currency: 'USD',
  reduceMotion: false,
  soundEffects: false,
  recordHistory: true,
  sidebarCollapsed: false,
};
