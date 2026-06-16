/**
 * Re-exports the currency-aware formatters. Kept as its own module so existing
 * imports from `@/lib/fmt` continue to work after the v2 currency overhaul.
 */
export { fmtCompact, fmtFull, fmtPct, type CurrencyCode } from "./currency";

export function pctRank(value: number, sorted: number[]) {
  if (!sorted.length) return 0;
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] < value) lo = mid + 1;
    else hi = mid;
  }
  return Math.round((lo / sorted.length) * 100);
}
