export interface ConstantItem {
  symbol: string;
  name: string;
  value: number;
  unit: string;
  category: 'Mathematics' | 'Physics' | 'Chemistry';
  insertKey: string;
  description: string;
}

export const CONSTANTS_LIBRARY: ConstantItem[] = [
  { symbol: 'π', name: 'Pi', value: Math.PI, unit: 'dimensionless', category: 'Mathematics', insertKey: 'pi', description: 'Ratio of a circle’s circumference to its diameter.' },
  { symbol: 'e', name: "Euler's Number", value: Math.E, unit: 'dimensionless', category: 'Mathematics', insertKey: 'e', description: 'Base of the natural logarithm.' },
  { symbol: 'φ', name: 'Golden Ratio', value: (1 + Math.sqrt(5)) / 2, unit: 'dimensionless', category: 'Mathematics', insertKey: 'phi', description: '(1 + √5) / 2, ratio found in geometry and nature.' },
  { symbol: 'τ', name: 'Tau', value: Math.PI * 2, unit: 'dimensionless', category: 'Mathematics', insertKey: 'tau', description: '2π, ratio of circumference to radius.' },
  { symbol: 'c', name: 'Speed of Light', value: 299792458, unit: 'm/s', category: 'Physics', insertKey: 'c', description: 'Exact speed of light in vacuum.' },
  { symbol: 'h', name: "Planck's Constant", value: 6.62607015e-34, unit: 'J·s', category: 'Physics', insertKey: 'h', description: 'Quantum of electromagnetic action.' },
  { symbol: 'G', name: 'Gravitational Constant', value: 6.6743e-11, unit: 'm³/(kg·s²)', category: 'Physics', insertKey: 'G', description: 'Newtonian constant of gravitation.' },
  { symbol: 'g₀', name: 'Standard Gravity', value: 9.80665, unit: 'm/s²', category: 'Physics', insertKey: 'g0', description: 'Standard acceleration due to Earth’s gravity.' },
  { symbol: 'Nₐ', name: "Avogadro's Number", value: 6.02214076e23, unit: 'mol⁻¹', category: 'Chemistry', insertKey: 'NA', description: 'Number of constituent particles per mole.' },
  { symbol: 'kB', name: 'Boltzmann Constant', value: 1.380649e-23, unit: 'J/K', category: 'Physics', insertKey: 'kB', description: 'Relates average kinetic energy to temperature.' },
  { symbol: 'R', name: 'Universal Gas Constant', value: 8.314462618, unit: 'J/(mol·K)', category: 'Chemistry', insertKey: 'R', description: 'Molar gas constant (Nₐ · kB).' },
  { symbol: 'qₑ', name: 'Elementary Charge', value: 1.602176634e-19, unit: 'C', category: 'Physics', insertKey: 'qe', description: 'Electric charge carried by a single proton.' },
  { symbol: 'mₑ', name: 'Electron Mass', value: 9.1093837015e-31, unit: 'kg', category: 'Physics', insertKey: 'me', description: 'Rest mass of an electron.' },
  { symbol: 'mₚ', name: 'Proton Mass', value: 1.67262192369e-27, unit: 'kg', category: 'Physics', insertKey: 'mp', description: 'Rest mass of a proton.' },
];
