const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const usdFullFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

/** $716,924,000,000 — full figure with thousands separators. */
export function fmtUsdFull(value: number): string {
  return usdFullFmt.format(value);
}

function trimFixed(s: string): string {
  return s.includes('.') ? s.replace(/\.?0+$/, '') : s;
}

/** $716.9B / $4.31T / $182.4B — compact archive style. */
export function fmtUsdCompact(value: number): string {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  if (abs >= 1e12) return `${sign}$${trimFixed((abs / 1e12).toFixed(2))}T`;
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(1)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
  return `${sign}$${abs.toFixed(0)}`;
}

/** $6.98 — diluted EPS. */
export function fmtEps(value: number): string {
  return `$${value.toFixed(2)}`;
}

/** Row-aware value formatting for statement figures. */
export function fmtValue(value: number, unit: 'usd' | 'eps', style: 'full' | 'compact'): string {
  if (unit === 'eps') return fmtEps(value);
  return style === 'full' ? fmtUsdFull(value) : fmtUsdCompact(value);
}

/** "2026-02-06" -> "Feb 6, 2026" (parsed manually; no timezone drift). */
export function fmtDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

/** "12-31" -> "Dec 31". */
export function fmtFiscalYearEnd(mmdd: string): string {
  const [m, d] = mmdd.split('-').map(Number);
  if (!m || !d) return mmdd;
  return `${MONTHS[m - 1]} ${d}`;
}

const ROMAN: Array<[number, string]> = [
  [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
];

/** Volume numbers for the shelf: 1 -> "I", 10 -> "X". */
export function toRoman(n: number): string {
  let out = '';
  let rest = n;
  for (const [v, s] of ROMAN) {
    while (rest >= v) {
      out += s;
      rest -= v;
    }
  }
  return out;
}
