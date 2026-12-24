export interface UnitDef {
  id: string;
  label: string;
  symbol: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

export interface UnitCategory {
  id: string;
  name: string;
  baseLabel: string;
  units: UnitDef[];
}

const lin = (id: string, label: string, symbol: string, factor: number): UnitDef => ({
  id,
  label,
  symbol,
  toBase: (v) => v * factor,
  fromBase: (v) => v / factor,
});

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: 'length',
    name: 'Length & Distance',
    baseLabel: 'meter',
    units: [
      lin('m', 'Meter', 'm', 1),
      lin('km', 'Kilometer', 'km', 1000),
      lin('cm', 'Centimeter', 'cm', 0.01),
      lin('mm', 'Millimeter', 'mm', 0.001),
      lin('um', 'Micrometer', 'µm', 1e-6),
      lin('nm', 'Nanometer', 'nm', 1e-9),
      lin('mi', 'Mile', 'mi', 1609.344),
      lin('yd', 'Yard', 'yd', 0.9144),
      lin('ft', 'Foot', 'ft', 0.3048),
      lin('in', 'Inch', 'in', 0.0254),
      lin('nmi', 'Nautical Mile', 'nmi', 1852),
      lin('ly', 'Light Year', 'ly', 9.4607304725808e15),
    ],
  },
  {
    id: 'mass',
    name: 'Mass & Weight',
    baseLabel: 'kilogram',
    units: [
      lin('kg', 'Kilogram', 'kg', 1),
      lin('g', 'Gram', 'g', 0.001),
      lin('mg', 'Milligram', 'mg', 1e-6),
      lin('t', 'Metric Tonne', 't', 1000),
      lin('lb', 'Pound', 'lb', 0.45359237),
      lin('oz', 'Ounce', 'oz', 0.028349523125),
      lin('st', 'Stone', 'st', 6.35029318),
      lin('ust', 'US Short Ton', 'ton', 907.18474),
    ],
  },
  {
    id: 'temperature',
    name: 'Temperature',
    baseLabel: 'Celsius',
    units: [
      { id: 'c', label: 'Celsius', symbol: '°C', toBase: (v) => v, fromBase: (v) => v },
      { id: 'f', label: 'Fahrenheit', symbol: '°F', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
      { id: 'k', label: 'Kelvin', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
      { id: 'r', label: 'Rankine', symbol: '°R', toBase: (v) => ((v - 491.67) * 5) / 9, fromBase: (v) => ((v + 273.15) * 9) / 5 },
    ],
  },
  {
    id: 'area',
    name: 'Area',
    baseLabel: 'm²',
    units: [
      lin('m2', 'Square Meter', 'm²', 1),
      lin('km2', 'Square Kilometer', 'km²', 1e6),
      lin('cm2', 'Square Centimeter', 'cm²', 1e-4),
      lin('ha', 'Hectare', 'ha', 10000),
      lin('acre', 'Acre', 'ac', 4046.8564224),
      lin('ft2', 'Square Foot', 'ft²', 0.09290304),
      lin('yd2', 'Square Yard', 'yd²', 0.83612736),
      lin('in2', 'Square Inch', 'in²', 0.00064516),
      lin('mi2', 'Square Mile', 'mi²', 2589988.110336),
    ],
  },
  {
    id: 'volume',
    name: 'Volume',
    baseLabel: 'liter',
    units: [
      lin('L', 'Liter', 'L', 1),
      lin('mL', 'Milliliter', 'mL', 0.001),
      lin('m3', 'Cubic Meter', 'm³', 1000),
      lin('cm3', 'Cubic Centimeter', 'cm³', 0.001),
      lin('gal', 'US Gallon', 'gal', 3.785411784),
      lin('qt', 'US Quart', 'qt', 0.946352946),
      lin('pt', 'US Pint', 'pt', 0.473176473),
      lin('cup', 'US Cup', 'cup', 0.2365882365),
      lin('floz', 'US Fluid Ounce', 'fl oz', 0.0295735296),
      lin('impgal', 'Imperial Gallon', 'imp gal', 4.54609),
    ],
  },
  {
    id: 'speed',
    name: 'Speed',
    baseLabel: 'm/s',
    units: [
      lin('mps', 'Meters per second', 'm/s', 1),
      lin('kmh', 'Kilometers per hour', 'km/h', 1 / 3.6),
      lin('mph', 'Miles per hour', 'mph', 0.44704),
      lin('kn', 'Knot', 'kn', 0.514444444),
      lin('fps', 'Feet per second', 'ft/s', 0.3048),
      lin('mach', 'Mach (sea level)', 'Ma', 340.29),
    ],
  },
  {
    id: 'time',
    name: 'Time',
    baseLabel: 'second',
    units: [
      lin('s', 'Second', 's', 1),
      lin('ms', 'Millisecond', 'ms', 0.001),
      lin('us', 'Microsecond', 'µs', 1e-6),
      lin('min', 'Minute', 'min', 60),
      lin('h', 'Hour', 'h', 3600),
      lin('d', 'Day', 'd', 86400),
      lin('wk', 'Week', 'wk', 604800),
      lin('yr', 'Year (365d)', 'yr', 31536000),
    ],
  },
  {
    id: 'pressure',
    name: 'Pressure',
    baseLabel: 'pascal',
    units: [
      lin('pa', 'Pascal', 'Pa', 1),
      lin('kpa', 'Kilopascal', 'kPa', 1000),
      lin('mpa', 'Megapascal', 'MPa', 1e6),
      lin('bar', 'Bar', 'bar', 100000),
      lin('atm', 'Atmosphere', 'atm', 101325),
      lin('psi', 'PSI', 'psi', 6894.757293168),
      lin('mmhg', 'Torr / mmHg', 'mmHg', 133.322387415),
    ],
  },
  {
    id: 'energy',
    name: 'Energy',
    baseLabel: 'joule',
    units: [
      lin('j', 'Joule', 'J', 1),
      lin('kj', 'Kilojoule', 'kJ', 1000),
      lin('mj', 'Megajoule', 'MJ', 1e6),
      lin('cal', 'Calorie (th)', 'cal', 4.184),
      lin('kcal', 'Kilocalorie', 'kcal', 4184),
      lin('wh', 'Watt-hour', 'Wh', 3600),
      lin('kwh', 'Kilowatt-hour', 'kWh', 3600000),
      lin('ev', 'Electronvolt', 'eV', 1.602176634e-19),
      lin('btu', 'BTU (IT)', 'BTU', 1055.05585262),
    ],
  },
  {
    id: 'power',
    name: 'Power',
    baseLabel: 'watt',
    units: [
      lin('w', 'Watt', 'W', 1),
      lin('kw', 'Kilowatt', 'kW', 1000),
      lin('mw', 'Megawatt', 'MW', 1e6),
      lin('hp', 'Horsepower (mech)', 'hp', 745.69987158),
      lin('btuh', 'BTU/hour', 'BTU/h', 0.29307107),
    ],
  },
  {
    id: 'force',
    name: 'Force',
    baseLabel: 'newton',
    units: [
      lin('n', 'Newton', 'N', 1),
      lin('kn', 'Kilonewton', 'kN', 1000),
      lin('dyn', 'Dyne', 'dyn', 1e-5),
      lin('lbf', 'Pound-force', 'lbf', 4.448221615),
      lin('kgf', 'Kilogram-force', 'kgf', 9.80665),
    ],
  },
  {
    id: 'density',
    name: 'Density',
    baseLabel: 'kg/m³',
    units: [
      lin('kgm3', 'kg per m³', 'kg/m³', 1),
      lin('gcm3', 'g per cm³', 'g/cm³', 1000),
      lin('gl', 'g per L', 'g/L', 1),
      lin('lbft3', 'lb per ft³', 'lb/ft³', 16.0184634),
    ],
  },
  {
    id: 'acceleration',
    name: 'Acceleration',
    baseLabel: 'm/s²',
    units: [
      lin('ms2', 'm/s²', 'm/s²', 1),
      lin('g', 'Standard g', 'g₀', 9.80665),
      lin('fts2', 'ft/s²', 'ft/s²', 0.3048),
      lin('cms2', 'Gal (cm/s²)', 'cm/s²', 0.01),
    ],
  },
  {
    id: 'torque',
    name: 'Torque',
    baseLabel: 'N·m',
    units: [
      lin('nm', 'Newton-meter', 'N·m', 1),
      lin('knm', 'Kilonewton-meter', 'kN·m', 1000),
      lin('lbft', 'Pound-foot', 'lb·ft', 1.355817948),
      lin('lbin', 'Pound-inch', 'lb·in', 0.112984829),
    ],
  },
  {
    id: 'frequency',
    name: 'Frequency',
    baseLabel: 'hertz',
    units: [
      lin('hz', 'Hertz', 'Hz', 1),
      lin('khz', 'Kilohertz', 'kHz', 1000),
      lin('mhz', 'Megahertz', 'MHz', 1e6),
      lin('ghz', 'Gigahertz', 'GHz', 1e9),
      lin('rpm', 'RPM', 'rpm', 1 / 60),
    ],
  },
  {
    id: 'angle',
    name: 'Angle',
    baseLabel: 'degree',
    units: [
      lin('deg', 'Degree', '°', 1),
      lin('rad', 'Radian', 'rad', 180 / Math.PI),
      lin('grad', 'Gradian', 'grad', 0.9),
      lin('turn', 'Turn', 'turn', 360),
      lin('arcmin', 'Arcminute', '′', 1 / 60),
      lin('arcsec', 'Arcsecond', '″', 1 / 3600),
    ],
  },
  {
    id: 'storage',
    name: 'Digital Storage',
    baseLabel: 'byte',
    units: [
      lin('b', 'Bit', 'b', 0.125),
      lin('B', 'Byte', 'B', 1),
      lin('KB', 'Kilobyte (SI)', 'KB', 1000),
      lin('MB', 'Megabyte (SI)', 'MB', 1e6),
      lin('GB', 'Gigabyte (SI)', 'GB', 1e9),
      lin('TB', 'Terabyte (SI)', 'TB', 1e12),
      lin('KiB', 'Kibibyte', 'KiB', 1024),
      lin('MiB', 'Mebibyte', 'MiB', 1048576),
      lin('GiB', 'Gibibyte', 'GiB', 1073741824),
      lin('TiB', 'Tebibyte', 'TiB', 1099511627776),
    ],
  },
  {
    id: 'datarate',
    name: 'Data Transfer Rate',
    baseLabel: 'bps',
    units: [
      lin('bps', 'Bits/sec', 'bps', 1),
      lin('kbps', 'Kilobits/sec', 'Kbps', 1000),
      lin('mbps', 'Megabits/sec', 'Mbps', 1e6),
      lin('gbps', 'Gigabits/sec', 'Gbps', 1e9),
      lin('Bps', 'Bytes/sec', 'B/s', 8),
      lin('MBps', 'Megabytes/sec', 'MB/s', 8e6),
    ],
  },
  {
    id: 'fuel',
    name: 'Fuel Economy',
    baseLabel: 'km/L',
    units: [
      lin('kml', 'km per Liter', 'km/L', 1),
      lin('mpgus', 'Miles/gal (US)', 'mpg (US)', 0.425143707),
      lin('mpguk', 'Miles/gal (UK)', 'mpg (UK)', 0.35400619),
      { id: 'l100km', label: 'L / 100 km', symbol: 'L/100km', toBase: (v) => (v === 0 ? 0 : 100 / v), fromBase: (v) => (v === 0 ? 0 : 100 / v) },
    ],
  },
  {
    id: 'current',
    name: 'Electric Current',
    baseLabel: 'ampere',
    units: [
      lin('A', 'Ampere', 'A', 1),
      lin('mA', 'Milliampere', 'mA', 1e-3),
      lin('uA', 'Microampere', 'µA', 1e-6),
      lin('kA', 'Kiloampere', 'kA', 1e3),
    ],
  },
  {
    id: 'voltage',
    name: 'Voltage',
    baseLabel: 'volt',
    units: [
      lin('V', 'Volt', 'V', 1),
      lin('mV', 'Millivolt', 'mV', 1e-3),
      lin('kV', 'Kilovolt', 'kV', 1e3),
      lin('MV', 'Megavolt', 'MV', 1e6),
    ],
  },
  {
    id: 'resistance',
    name: 'Electrical Resistance',
    baseLabel: 'ohm',
    units: [
      lin('ohm', 'Ohm', 'Ω', 1),
      lin('kohm', 'Kiloohm', 'kΩ', 1e3),
      lin('mohm', 'Megaohm', 'MΩ', 1e6),
      lin('milli', 'Milliohm', 'mΩ', 1e-3),
    ],
  },
  {
    id: 'capacitance',
    name: 'Capacitance',
    baseLabel: 'farad',
    units: [
      lin('F', 'Farad', 'F', 1),
      lin('mF', 'Millifarad', 'mF', 1e-3),
      lin('uF', 'Microfarad', 'µF', 1e-6),
      lin('nF', 'Nanofarad', 'nF', 1e-9),
      lin('pF', 'Picofarad', 'pF', 1e-12),
    ],
  },
  {
    id: 'inductance',
    name: 'Inductance',
    baseLabel: 'henry',
    units: [
      lin('H', 'Henry', 'H', 1),
      lin('mH', 'Millihenry', 'mH', 1e-3),
      lin('uH', 'Microhenry', 'µH', 1e-6),
      lin('nH', 'Nanohenry', 'nH', 1e-9),
    ],
  },
  {
    id: 'magnetic',
    name: 'Magnetic Field',
    baseLabel: 'tesla',
    units: [
      lin('T', 'Tesla', 'T', 1),
      lin('mT', 'Millitesla', 'mT', 1e-3),
      lin('uT', 'Microtesla', 'µT', 1e-6),
      lin('G', 'Gauss', 'G', 1e-4),
    ],
  },
  {
    id: 'luminosity',
    name: 'Luminous Intensity',
    baseLabel: 'candela',
    units: [
      lin('cd', 'Candela', 'cd', 1),
      lin('mcd', 'Millicandela', 'mcd', 1e-3),
      lin('hk', 'Hefnerkerze', 'HK', 0.903),
    ],
  },
  {
    id: 'cooking',
    name: 'Cooking Measurements',
    baseLabel: 'milliliter',
    units: [
      lin('ml', 'Milliliter', 'mL', 1),
      lin('tsp', 'Teaspoon (US)', 'tsp', 4.92892159),
      lin('tbsp', 'Tablespoon (US)', 'tbsp', 14.7867648),
      lin('floz', 'Fluid Ounce (US)', 'fl oz', 29.5735296),
      lin('cup', 'Cup (US)', 'cup', 236.5882365),
      lin('pt', 'Pint (US)', 'pt', 473.176473),
    ],
  },
];
