/**
 * Compensation Radar — 5-axis company profile, each on a 0-100 scale.
 *
 *   pay           Median TC vs market median   (higher = pays more)
 *   equity        Equity share of total comp   (higher = more upside-skewed)
 *   velocity      Rung-to-rung TC delta        (higher = faster comp growth across the ladder)
 *   upside        P90 / P50 ratio              (higher = more variance at the top)
 *   predictable   100 − equity                 (inverse of equity dominance)
 */

export interface RadarAxes {
  pay: number;
  equity: number;
  velocity: number;
  upside: number;
  predictable: number;
}

interface Input {
  companyMedian: number;
  marketMedian: number;
  companyP90: number;
  totalsByRank: { rank: number; p50: number }[];
  avgBase: number;
  avgEquity: number;
  avgTotal: number;
}

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

export function computeRadar(input: Input): RadarAxes {
  // Pay: 50 = at market median, 100 = 2× market, 0 = half market.
  const payRatio = input.companyMedian / Math.max(1, input.marketMedian);
  const pay = clamp(50 + (payRatio - 1) * 100);

  // Equity share — 0-100% mapped directly.
  const equityShare = input.avgEquity / Math.max(1, input.avgTotal);
  const equity = clamp(equityShare * 100);

  // Velocity: average rung-to-rung % delta over the ladder.
  const ranks = input.totalsByRank.sort((a, b) => a.rank - b.rank);
  const deltas: number[] = [];
  for (let i = 1; i < ranks.length; i++) {
    deltas.push((ranks[i].p50 - ranks[i - 1].p50) / Math.max(1, ranks[i - 1].p50));
  }
  const avgDelta = deltas.length ? deltas.reduce((a, b) => a + b, 0) / deltas.length : 0;
  // 50% per rung → 75 on the axis; 100% per rung → 100.
  const velocity = clamp(avgDelta * 150);

  // Upside: P90/P50 ratio. 1.0=identical (0), 2.0=double (100).
  const upsideRatio = input.companyP90 / Math.max(1, input.companyMedian);
  const upside = clamp((upsideRatio - 1) * 100);

  const predictable = clamp(100 - equity);

  return {
    pay: Math.round(pay),
    equity: Math.round(equity),
    velocity: Math.round(velocity),
    upside: Math.round(upside),
    predictable: Math.round(predictable),
  };
}
