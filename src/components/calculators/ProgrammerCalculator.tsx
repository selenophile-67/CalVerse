import React, { useMemo, useState } from 'react';
import { Copy } from 'lucide-react';
import { formatBigIntInBase, maskToWord, parseBigIntInBase } from '../../core/mathUtils';
import { useCalc } from '../../context/CalcContext';
import { copyToClipboard } from '../../utils/export';

type WordSize = 8 | 16 | 32 | 64;

export const ProgrammerCalculator: React.FC = () => {
  const { notify, addHistory } = useCalc();
  const [tab, setTab] = useState<'calc' | 'tools' | 'subnet' | 'truth'>('calc');
  const [base, setBase] = useState<number>(10);
  const [wordSize, setWordSize] = useState<WordSize>(32);
  const [signed, setSigned] = useState(true);
  const [rawA, setRawA] = useState('255');
  const [rawB, setRawB] = useState('15');
  const [textInput, setTextInput] = useState('Calc');
  const [floatInput, setFloatInput] = useState('3.14159');
  const [ipAddr, setIpAddr] = useState('192.168.1.42');
  const [cidr, setCidr] = useState(24);
  const [logicGate, setLogicGate] = useState<'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR' | 'XNOR'>('XOR');

  const valA = useMemo(() => {
    try { return maskToWord(parseBigIntInBase(rawA, base), wordSize, signed); }
    catch { return null; }
  }, [rawA, base, wordSize, signed]);

  const valB = useMemo(() => {
    try { return maskToWord(parseBigIntInBase(rawB, base), wordSize, signed); }
    catch { return null; }
  }, [rawB, base, wordSize, signed]);

  const unsignedA = valA !== null ? maskToWord(valA, wordSize, false) : 0n;
  const unsignedB = valB !== null ? maskToWord(valB, wordSize, false) : 0n;
  const mask = (1n << BigInt(wordSize)) - 1n;

  const binStr = unsignedA.toString(2).padStart(wordSize, '0');
  const setBitCount = binStr.split('').filter((c) => c === '1').length;

  const grayCode = unsignedA ^ (unsignedA >> 1n);
  const onesComp = (~unsignedA) & mask;
  const twosComp = ((~unsignedA) + 1n) & mask;

  const applyOp = (op: string) => {
    if (valA === null) return;
    let res = unsignedA;
    switch (op) {
      case 'AND': res = unsignedA & unsignedB; break;
      case 'OR': res = unsignedA | unsignedB; break;
      case 'XOR': res = unsignedA ^ unsignedB; break;
      case 'NAND': res = (~(unsignedA & unsignedB)) & mask; break;
      case 'NOR': res = (~(unsignedA | unsignedB)) & mask; break;
      case 'XNOR': res = (~(unsignedA ^ unsignedB)) & mask; break;
      case 'NOT': res = (~unsignedA) & mask; break;
      case 'SHL': res = (unsignedA << 1n) & mask; break;
      case 'SHR': res = unsignedA >> 1n; break;
      case 'ROL': res = ((unsignedA << 1n) | (unsignedA >> BigInt(wordSize - 1))) & mask; break;
      case 'ROR': res = ((unsignedA >> 1n) | (unsignedA << BigInt(wordSize - 1))) & mask; break;
      case 'ADD': res = (unsignedA + unsignedB) & mask; break;
      case 'SUB': res = (unsignedA - unsignedB) & mask; break;
    }
    const finalVal = maskToWord(res, wordSize, signed);
    const out = formatBigIntInBase(finalVal, base);
    setRawA(out);
    addHistory('programmer', `${op} (base ${base}, ${wordSize}-bit)`, out);
  };

  const toggleBit = (bitIndexFromRight: number) => {
    const toggled = unsignedA ^ (1n << BigInt(bitIndexFromRight));
    const finalVal = maskToWord(toggled, wordSize, signed);
    setRawA(formatBigIntInBase(finalVal, base));
  };

  const bcdString = useMemo(() => {
    const dec = (unsignedA < 0n ? -unsignedA : unsignedA).toString(10);
    return dec.split('').map((d) => Number(d).toString(2).padStart(4, '0')).join(' ');
  }, [unsignedA]);

  // IEEE 754 float64
  const ieee754 = useMemo(() => {
    const n = Number(floatInput);
    if (Number.isNaN(n)) return null;
    const buf = new ArrayBuffer(8);
    const view = new DataView(buf);
    view.setFloat64(0, n, false);
    const hi = view.getUint32(0).toString(2).padStart(32, '0');
    const lo = view.getUint32(4).toString(2).padStart(32, '0');
    const bits = hi + lo;
    const hex = view.getUint32(0).toString(16).padStart(8, '0') + view.getUint32(4).toString(16).padStart(8, '0');
    return {
      sign: bits[0],
      exponent: bits.slice(1, 12),
      mantissa: bits.slice(12),
      hex: hex.toUpperCase(),
    };
  }, [floatInput]);

  // IPv4 subnet calculation
  const subnet = useMemo(() => {
    const parts = ipAddr.trim().split('.').map(Number);
    if (parts.length !== 4 || parts.some((p) => !Number.isInteger(p) || p < 0 || p > 255)) return null;
    const ipInt = (((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3]) >>> 0;
    const c = Math.max(0, Math.min(32, Math.floor(cidr)));
    const maskInt = c === 0 ? 0 : (0xffffffff << (32 - c)) >>> 0;
    const network = (ipInt & maskInt) >>> 0;
    const broadcast = (network | (~maskInt >>> 0)) >>> 0;
    const toIp = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
    const totalHosts = Math.pow(2, 32 - c);
    const usable = c >= 31 ? totalHosts : Math.max(0, totalHosts - 2);
    return {
      network: toIp(network),
      broadcast: toIp(broadcast),
      mask: toIp(maskInt),
      wildcard: toIp(~maskInt >>> 0),
      firstHost: c >= 31 ? toIp(network) : toIp(network + 1),
      lastHost: c >= 31 ? toIp(broadcast) : toIp(broadcast - 1),
      usable,
    };
  }, [ipAddr, cidr]);

  const validChars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'.slice(0, base);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--cv-surface-muted)] w-fit">
        {[
          { id: 'calc', label: 'Base & Bitwise' },
          { id: 'tools', label: 'ASCII · IEEE 754' },
          { id: 'subnet', label: 'IPv4 Subnet' },
          { id: 'truth', label: 'Logic Gates' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
              tab === t.id ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-xs' : 'text-[var(--cv-text-muted)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'calc' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            <div className="cv-surface rounded-2xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  {([8, 16, 32, 64] as WordSize[]).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWordSize(w)}
                      className={`px-2.5 py-1 rounded-md font-mono font-semibold border ${
                        wordSize === w ? 'bg-[var(--cv-accent)] text-[var(--cv-accent-text)] border-transparent' : 'cv-key'
                      }`}
                    >
                      {w === 8 ? 'BYTE' : w === 16 ? 'WORD' : w === 32 ? 'DWORD' : 'QWORD'}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setSigned((s) => !s)}
                    className="cv-key px-2.5 py-1 rounded-md font-medium"
                  >
                    {signed ? 'Signed' : 'Unsigned'}
                  </button>
                </div>
                <label className="flex items-center gap-2">
                  <span className="text-[var(--cv-text-subtle)]">Input base:</span>
                  <select
                    value={base}
                    onChange={(e) => setBase(Number(e.target.value))}
                    className="cv-input rounded-md px-2 py-1 font-mono"
                  >
                    {[2, 8, 10, 16, ...Array.from({ length: 35 }, (_, i) => i + 2).filter((b) => ![2, 8, 10, 16].includes(b))].map((b) => (
                      <option key={b} value={b}>Base {b}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-xs text-[var(--cv-text-subtle)]">Operand A (base {base})</span>
                  <input
                    value={rawA}
                    onChange={(e) => setRawA(e.target.value.toUpperCase())}
                    className={`cv-input w-full rounded-xl px-3 py-2 font-mono text-lg font-semibold ${valA === null ? 'border-red-500' : ''}`}
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-[var(--cv-text-subtle)]">Operand B (base {base})</span>
                  <input
                    value={rawB}
                    onChange={(e) => setRawB(e.target.value.toUpperCase())}
                    className={`cv-input w-full rounded-xl px-3 py-2 font-mono text-lg font-semibold ${valB === null ? 'border-red-500' : ''}`}
                  />
                </label>
              </div>

              {valA === null && (
                <p className="text-xs text-red-500">Invalid digit in Operand A for base {base}.</p>
              )}

              {/* Bitwise Operations */}
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                {['AND', 'OR', 'XOR', 'NOT', 'NAND', 'NOR', 'XNOR', 'SHL', 'SHR', 'ROL', 'ROR', 'ADD', 'SUB'].map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => applyOp(op)}
                    className="cv-key-op py-2 rounded-lg text-xs font-mono font-semibold"
                  >
                    {op}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setRawA('0')}
                  className="cv-key py-2 rounded-lg text-xs font-semibold"
                >
                  AC
                </button>
              </div>

              {/* Base-aware keypad */}
              <div className="grid grid-cols-6 sm:grid-cols-8 gap-1">
                {'0123456789ABCDEF'.split('').map((ch) => {
                  const disabled = !validChars.includes(ch);
                  return (
                    <button
                      key={ch}
                      type="button"
                      disabled={disabled}
                      onClick={() => setRawA((prev) => (prev === '0' ? ch : prev + ch))}
                      className="cv-key py-2 rounded-lg text-xs font-mono font-semibold"
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Binary Bit Editor */}
            <div className="cv-surface rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <h3 className="text-sm font-semibold text-[var(--cv-text)]">Interactive {wordSize}-bit Binary Editor</h3>
                <span className="font-mono text-[var(--cv-text-subtle)]">Set bits (popcount): {setBitCount}</span>
              </div>
              <div className="grid grid-cols-8 sm:grid-cols-16 gap-1">
                {binStr.split('').map((bit, idx) => {
                  const fromRight = wordSize - 1 - idx;
                  return (
                    <button
                      key={fromRight}
                      type="button"
                      onClick={() => toggleBit(fromRight)}
                      className={`rounded-md py-1.5 text-center font-mono text-xs border transition-colors ${
                        bit === '1'
                          ? 'bg-[var(--cv-accent)] text-[var(--cv-accent-text)] border-transparent font-bold'
                          : 'bg-[var(--cv-surface-muted)] text-[var(--cv-text-muted)] border-[var(--cv-border)]'
                      }`}
                      title={`Bit ${fromRight}`}
                    >
                      <div>{bit}</div>
                      <div className="text-[9px] opacity-70">{fromRight}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Simultaneous Representations */}
          <div className="cv-surface rounded-2xl p-4 space-y-3 h-fit">
            <h3 className="text-sm font-semibold text-[var(--cv-text)] pb-2 border-b border-[var(--cv-border)]">
              Simultaneous Bases
            </h3>
            {[
              { label: 'HEX (16)', value: formatBigIntInBase(unsignedA, 16) },
              { label: 'DEC (10)', value: valA !== null ? valA.toString(10) : '—' },
              { label: 'OCT (8)', value: formatBigIntInBase(unsignedA, 8) },
              { label: 'BIN (2)', value: unsignedA.toString(2) },
              { label: 'Gray Code', value: grayCode.toString(2) },
              { label: '1’s Complement', value: onesComp.toString(16).toUpperCase() },
              { label: '2’s Complement', value: twosComp.toString(16).toUpperCase() },
              { label: 'BCD', value: bcdString },
            ].map((row) => (
              <div key={row.label} className="flex items-start justify-between gap-2 pb-2 border-b last:border-b-0 border-[var(--cv-border)]">
                <div className="min-w-0">
                  <div className="text-[11px] text-[var(--cv-text-subtle)]">{row.label}</div>
                  <div className="font-mono text-xs font-semibold text-[var(--cv-text)] break-all tabular-nums">
                    {row.value}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await copyToClipboard(row.value);
                    notify(`Copied ${row.label}`, 'success');
                  }}
                  className="p-1 text-[var(--cv-text-subtle)] hover:text-[var(--cv-text)] shrink-0"
                  aria-label={`Copy ${row.label}`}
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'tools' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="cv-surface rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--cv-text)]">ASCII / Unicode / Binary Converter</h3>
            <input
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Type text..."
              className="cv-input w-full rounded-lg px-3 py-2 text-sm font-mono"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-[var(--cv-border)] text-[var(--cv-text-subtle)]">
                    <th className="py-1.5 text-left">Char</th>
                    <th className="py-1.5 text-right">Dec</th>
                    <th className="py-1.5 text-right">Hex</th>
                    <th className="py-1.5 text-right">Binary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--cv-border)]">
                  {textInput.slice(0, 24).split('').map((ch, idx) => {
                    const code = ch.charCodeAt(0);
                    return (
                      <tr key={idx}>
                        <td className="py-1.5 font-semibold">{ch === ' ' ? '␣' : ch}</td>
                        <td className="py-1.5 text-right">{code}</td>
                        <td className="py-1.5 text-right">U+{code.toString(16).toUpperCase().padStart(4, '0')}</td>
                        <td className="py-1.5 text-right">{code.toString(2).padStart(8, '0')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="cv-surface rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--cv-text)]">IEEE 754 Double Precision (64-bit)</h3>
            <input
              value={floatInput}
              onChange={(e) => setFloatInput(e.target.value)}
              placeholder="e.g. 3.14159"
              className="cv-input w-full rounded-lg px-3 py-2 text-sm font-mono"
            />
            {ieee754 ? (
              <div className="space-y-2.5 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-[var(--cv-surface-muted)]">
                  <div className="text-[var(--cv-text-subtle)]">Hex Representation</div>
                  <div className="font-semibold text-[var(--cv-text)] mt-0.5">0x{ieee754.hex}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--cv-surface-muted)]">
                  <div className="text-[var(--cv-text-subtle)]">Sign (1 bit)</div>
                  <div className="font-semibold text-[var(--cv-text)]">{ieee754.sign}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--cv-surface-muted)]">
                  <div className="text-[var(--cv-text-subtle)]">Exponent (11 bits)</div>
                  <div className="font-semibold text-[var(--cv-text)] break-all">{ieee754.exponent}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--cv-surface-muted)]">
                  <div className="text-[var(--cv-text-subtle)]">Mantissa (52 bits)</div>
                  <div className="font-semibold text-[var(--cv-text)] break-all">{ieee754.mantissa}</div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-red-500">Enter a valid floating-point number.</p>
            )}
          </div>
        </div>
      )}

      {tab === 'subnet' && (
        <div className="cv-surface rounded-2xl p-5 max-w-2xl space-y-4">
          <h3 className="text-sm font-semibold text-[var(--cv-text)]">IPv4 Subnet Calculator</h3>
          <div className="flex flex-wrap gap-3 items-end">
            <label className="flex-1 min-w-[180px] space-y-1 text-xs">
              <span className="text-[var(--cv-text-subtle)]">IPv4 Address</span>
              <input value={ipAddr} onChange={(e) => setIpAddr(e.target.value)} className="cv-input w-full rounded-lg px-3 py-2 font-mono" />
            </label>
            <label className="w-28 space-y-1 text-xs">
              <span className="text-[var(--cv-text-subtle)]">CIDR (/)</span>
              <input type="number" min={0} max={32} value={cidr} onChange={(e) => setCidr(Number(e.target.value))} className="cv-input w-full rounded-lg px-3 py-2 font-mono" />
            </label>
          </div>
          {subnet ? (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              {[
                ['Network Address', subnet.network],
                ['Broadcast Address', subnet.broadcast],
                ['Subnet Mask', subnet.mask],
                ['Wildcard Mask', subnet.wildcard],
                ['First Usable Host', subnet.firstHost],
                ['Last Usable Host', subnet.lastHost],
                ['Usable Hosts', subnet.usable.toLocaleString()],
              ].map(([k, v]) => (
                <div key={k} className="p-3 rounded-lg bg-[var(--cv-surface-muted)]">
                  <dt className="text-[var(--cv-text-subtle)] font-sans">{k}</dt>
                  <dd className="font-semibold text-[var(--cv-text)] mt-0.5 tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-xs text-red-500">Enter a valid IPv4 address (e.g. 192.168.1.42).</p>
          )}
        </div>
      )}

      {tab === 'truth' && (
        <div className="cv-surface rounded-2xl p-5 max-w-xl space-y-4">
          <h3 className="text-sm font-semibold text-[var(--cv-text)]">Logic Gate Truth Table</h3>
          <div className="flex flex-wrap gap-1.5">
            {(['AND', 'OR', 'XOR', 'NAND', 'NOR', 'XNOR'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setLogicGate(g)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border ${
                  logicGate === g ? 'bg-[var(--cv-accent)] text-[var(--cv-accent-text)] border-transparent' : 'cv-key'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
          <table className="w-full text-xs font-mono tabular-nums">
            <thead>
              <tr className="border-b border-[var(--cv-border)] text-[var(--cv-text-subtle)]">
                <th className="py-2 text-center">A</th>
                <th className="py-2 text-center">B</th>
                <th className="py-2 text-center">A {logicGate} B</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--cv-border)]">
              {[[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => {
                let out = 0;
                if (logicGate === 'AND') out = a & b;
                if (logicGate === 'OR') out = a | b;
                if (logicGate === 'XOR') out = a ^ b;
                if (logicGate === 'NAND') out = 1 - (a & b);
                if (logicGate === 'NOR') out = 1 - (a | b);
                if (logicGate === 'XNOR') out = 1 - (a ^ b);
                return (
                  <tr key={`${a}-${b}`}>
                    <td className="py-2 text-center">{a}</td>
                    <td className="py-2 text-center">{b}</td>
                    <td className={`py-2 text-center font-bold ${out ? 'text-[var(--cv-accent)]' : 'text-[var(--cv-text-subtle)]'}`}>{out}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
