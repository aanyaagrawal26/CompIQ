/**
 * Proprietary compensation health score (0-100).
 * Composed of four weighted factors:
 *   - Market position (40)   how the offer compares to the relevant percentile band
 *   - Level alignment (20)   whether YOE matches the level's expected range
 *   - Location adjustment (20) whether base is appropriate for cost index
 *   - Compensation mix (20)  whether base/equity/bonus split looks healthy
 */

import { PercentileSummary } from "./percentiles";

export interface HealthInputs {
  offerTotal: number;
  base: number;
  bonus: number;
  equity: number;
  yoe: number;
  levelYoeMin: number;
  levelYoeMax: number;
  costIndex: number;
  market: PercentileSummary;
}

export interface HealthFactor {
  id: "market" | "level" | "location" | "mix";
  label: string;
  score: number; // 0-100
  weight: number;
  explanation: string;
}

export interface HealthScoreResult {
  score: number;
  factors: HealthFactor[];
  headline: string;
  percentile: number;
}

function clamp(n: number, lo = 0, hi = 100) {
  return Math.max(lo, Math.min(hi, n));
}

export function computeHealthScore(input: HealthInputs): HealthScoreResult {
  const { offerTotal, base, bonus, equity, yoe, levelYoeMin, levelYoeMax, costIndex, market } = input;

  // ── Factor 1: market position ────────────────────────────────────────────
  // Maps where offer falls relative to p25/p50/p75/p90 of role+level+location market.
  let marketScore: number;
  if (market.n === 0) marketScore = 60;
  else if (offerTotal >= market.p90) marketScore = 100;
  else if (offerTotal >= market.p75) marketScore = 85 + 15 * ((offerTotal - market.p75) / Math.max(1, market.p90 - market.p75));
  else if (offerTotal >= market.p50) marketScore = 65 + 20 * ((offerTotal - market.p50) / Math.max(1, market.p75 - market.p50));
  else if (offerTotal >= market.p25) marketScore = 40 + 25 * ((offerTotal - market.p25) / Math.max(1, market.p50 - market.p25));
  else marketScore = 40 * (offerTotal / Math.max(1, market.p25));
  marketScore = clamp(marketScore);

  const percentile = market.n
    ? offerTotal >= market.p90 ? 92
    : offerTotal >= market.p75 ? 78
    : offerTotal >= market.p50 ? 55
    : offerTotal >= market.p25 ? 32 : 12
    : 50;

  // ── Factor 2: level alignment ────────────────────────────────────────────
  let levelScore: number;
  if (yoe >= levelYoeMin && yoe <= levelYoeMax) levelScore = 100;
  else if (yoe < levelYoeMin) levelScore = clamp(100 - (levelYoeMin - yoe) * 18);
  else levelScore = clamp(100 - (yoe - levelYoeMax) * 12);

  // ── Factor 3: location adjustment ────────────────────────────────────────
  // Healthy base salary for the cost index roughly tracks: 120k * costIndex (USD).
  const expectedBase = 150_000 * costIndex;
  const ratio = base / expectedBase;
  const locScore = clamp(100 - Math.abs(1 - ratio) * 80);

  // ── Factor 4: comp mix ──────────────────────────────────────────────────
  // Targets: base 55-70%, equity 20-35%, bonus 5-15% of total.
  const safeTotal = Math.max(1, offerTotal);
  const baseShare = base / safeTotal;
  const equityShare = equity / safeTotal;
  const bonusShare = bonus / safeTotal;
  const mixDistance =
    Math.abs(baseShare - 0.62) * 1.2 +
    Math.abs(equityShare - 0.28) * 1.0 +
    Math.abs(bonusShare - 0.10) * 0.8;
  const mixScore = clamp(100 - mixDistance * 220);

  const factors: HealthFactor[] = [
    {
      id: "market",
      label: "Market position",
      score: Math.round(marketScore),
      weight: 0.4,
      explanation:
        market.n === 0
          ? "Insufficient market data for an exact comparison."
          : `Offer sits around the ${percentile}th percentile of comparable roles.`,
    },
    {
      id: "level",
      label: "Level alignment",
      score: Math.round(levelScore),
      weight: 0.2,
      explanation:
        yoe < levelYoeMin
          ? `${yoe}y experience is below this level's typical ${levelYoeMin}-${levelYoeMax}y band — strong leverage to push.`
          : yoe > levelYoeMax
          ? `${yoe}y experience exceeds the typical ${levelYoeMin}-${levelYoeMax}y band — consider targeting the next level.`
          : `${yoe}y of experience aligns with this level's typical ${levelYoeMin}-${levelYoeMax}y band.`,
    },
    {
      id: "location",
      label: "Location adjustment",
      score: Math.round(locScore),
      weight: 0.2,
      explanation:
        ratio < 0.85
          ? "Base is below what cost-of-living for this market would suggest."
          : ratio > 1.15
          ? "Base runs higher than the local market norm — solid baseline."
          : "Base is well-calibrated to local cost of living.",
    },
    {
      id: "mix",
      label: "Compensation mix",
      score: Math.round(mixScore),
      weight: 0.2,
      explanation: `Mix: ${(baseShare * 100).toFixed(0)}% base / ${(equityShare * 100).toFixed(0)}% equity / ${(bonusShare * 100).toFixed(0)}% bonus.`,
    },
  ];

  const score = Math.round(
    factors.reduce((sum, f) => sum + f.score * f.weight, 0),
  );

  const headline =
    score >= 85 ? "Strong offer"
    : score >= 70 ? "Healthy offer with room to negotiate"
    : score >= 55 ? "Below market — push back"
    : "Significantly under-leveled";

  return { score, factors, headline, percentile };
}
