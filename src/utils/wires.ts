import type { WireColorKey, WireItem } from '../types';

interface WirePalette {
  colorKey: WireColorKey;
  label: string;
  primaryHex: string;
  darkHex: string;
  stripeHex: string;
}

const WIRE_PALETTES: WirePalette[] = [
  {
    colorKey: 'red',
    label: 'Dây Đỏ',
    primaryHex: '#DC2626',
    darkHex: '#7F1D1D',
    stripeHex: '#FCA5A5',
  },
  {
    colorKey: 'blue',
    label: 'Dây Xanh dương',
    primaryHex: '#2563EB',
    darkHex: '#1E3A8A',
    stripeHex: '#93C5FD',
  },
  {
    colorKey: 'yellow',
    label: 'Dây Vàng',
    primaryHex: '#EAB308',
    darkHex: '#854D0E',
    stripeHex: '#FEF08A',
  },
  {
    colorKey: 'green',
    label: 'Dây Xanh lá',
    primaryHex: '#16A34A',
    darkHex: '#14532D',
    stripeHex: '#86EFAC',
  },
  {
    colorKey: 'white',
    label: 'Dây Trắng',
    primaryHex: '#D1D5DB',
    darkHex: '#6B7280',
    stripeHex: '#374151',
  },
];

function secureRandomInt(maxExclusive: number): number {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

export function generateWireSet(wireCount: 3 | 4 | 5, safeWireCount: 1 | 2): WireItem[] {
  const clampedSafe = Math.max(1, Math.min(safeWireCount, wireCount - 1));

  // Choose unique safe indices fairly
  const pool = Array.from({ length: wireCount }, (_, i) => i);
  const safeIndices = new Set<number>();
  for (let i = 0; i < clampedSafe; i++) {
    const pickPos = secureRandomInt(pool.length);
    safeIndices.add(pool[pickPos]);
    pool.splice(pickPos, 1);
  }

  return Array.from({ length: wireCount }, (_, idx) => {
    const palette = WIRE_PALETTES[idx % WIRE_PALETTES.length];
    return {
      id: `wire-${idx}-${Date.now()}-${secureRandomInt(10000)}`,
      index: idx,
      code: String(idx + 1).padStart(2, '0'),
      label: palette.label,
      colorKey: palette.colorKey,
      primaryHex: palette.primaryHex,
      darkHex: palette.darkHex,
      stripeHex: palette.stripeHex,
      isSafe: safeIndices.has(idx),
      isCut: false,
      cutResult: null,
    };
  });
}

export function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatClockParts(totalSeconds: number): { main: string; ms: string } {
  const clampedMs = Math.max(0, Math.round(totalSeconds * 1000));
  const totalWholeSec = Math.floor(clampedMs / 1000);
  const mins = Math.floor(totalWholeSec / 60);
  const secs = totalWholeSec % 60;
  const ms = clampedMs % 1000;
  return {
    main: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
    ms: String(ms).padStart(3, '0'),
  };
}
