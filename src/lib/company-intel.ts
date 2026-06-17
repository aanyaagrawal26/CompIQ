/**
 * Company market-intelligence engine.
 *
 * Turns raw company data into four decision-grade scores (0-100) that don't
 * exist on a plain salary-listing site:
 *
 *   competitiveness  where this company's median ranks vs every other tracked company
 *   hiringVelocity   submission momentum year-over-year — a proxy for hiring activity
 *   growth           how fast comp compounds up the ladder + the YoY trend slope
 *   positioning      median vs the cross-company market median, as a labelled index
 */

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

export interface CompanyIntelInput {
  companyMedian: number;
  /** Medians of every tracked company (including this one), for ranking. */
  allCompanyMedians: number[];
  /** Submission counts keyed by calendar year. */
  entriesByYear: { year: number; count: number }[];
  /** Ladder medians ordered by canonical rank. */
  ladderByRank: { rank: number; p50: number }[];
  /** Median TC by submission year (ascending). */
  trend: { year: number; p50: number }[];
  marketMedian: number;
}

export interface ScoreBlock {
  score: number;
  label: string;
  detail: string;
}

export interface CompanyIntel {
  competitiveness: ScoreBlock & { rank: number; total: number };
  hiringVelocity: ScoreBlock & { deltaPct: number };
  growth: ScoreBlock & { ladderVelocityPct: number; trendSlopePct: number };
  positioning: ScoreBlock & { vsMarketPct: number };
  overall: number;
}

export function computeCompanyIntel(input: CompanyIntelInput): CompanyIntel {
  // ── Competitiveness — percentile rank of median vs all companies ──────────
  const sorted = [...input.allCompanyMedians].sort((a, b) => a - b);
  const below = sorted.filter((m) => m < input.companyMedian).length;
  const total = Math.max(1, sorted.length);
  const competitivenessScore = clamp(Math.round((below / total) * 100));
  const rank = total - below; // 1 = highest median
  const compLabel =
    competitivenessScore >= 80 ? "Top-of-market payer" :
    competitivenessScore >= 55 ? "Above-market payer" :
    competitivenessScore >= 35 ? "Market-rate payer" : "Below-market payer";

  // ── Hiring velocity — recent vs prior submission volume ───────────────────
  const years = [...input.entriesByYear].sort((a, b) => a.year - b.year);
  const recent = years[years.length - 1]?.count ?? 0;
  const prior = years[years.length - 2]?.count ?? 0;
  const deltaPct = prior > 0 ? Math.round((recent / prior - 1) * 100) : recent > 0 ? 100 : 0;
  // Map [-50%, +100%] onto [0, 100], centered at 50 for flat.
  const hiringScore = clamp(Math.round(50 + deltaPct * 0.5));
  const hiringLabel =
    deltaPct >= 25 ? "Accelerating hiring" :
    deltaPct >= 5 ? "Steady hiring" :
    deltaPct > -15 ? "Flat hiring" : "Cooling hiring";

  // ── Growth — ladder velocity + YoY trend slope ────────────────────────────
  const ranks = [...input.ladderByRank].sort((a, b) => a.rank - b.rank);
  const rungDeltas: number[] = [];
  for (let i = 1; i < ranks.length; i++) {
    if (ranks[i - 1].p50 > 0) rungDeltas.push(ranks[i].p50 / ranks[i - 1].p50 - 1);
  }
  const ladderVelocity = rungDeltas.length ? rungDeltas.reduce((a, b) => a + b, 0) / rungDeltas.length : 0;

  const trend = [...input.trend].sort((a, b) => a.year - b.year);
  const trendSlope = trend.length > 1 && trend[0].p50 > 0
    ? trend[trend.length - 1].p50 / trend[0].p50 - 1
    : 0;

  // 40% per rung → ~80; +30% trend over window → +30. Blended.
  const growthScore = clamp(Math.round(ladderVelocity * 150 + trendSlope * 80));
  const growthLabel =
    growthScore >= 75 ? "Steep comp growth" :
    growthScore >= 50 ? "Healthy comp growth" :
    growthScore >= 30 ? "Modest comp growth" : "Flat comp growth";

  // ── Positioning — median vs market median ─────────────────────────────────
  const vsMarketPct = input.marketMedian > 0
    ? Math.round((input.companyMedian / input.marketMedian - 1) * 100)
    : 0;
  const positioningIndex = clamp(Math.round(50 + vsMarketPct * 1.2));
  const positioningLabel =
    vsMarketPct >= 20 ? "Premium" :
    vsMarketPct >= 5 ? "Above market" :
    vsMarketPct > -5 ? "At market" :
    vsMarketPct > -20 ? "Below market" : "Value";

  const overall = Math.round(
    competitivenessScore * 0.35 + hiringScore * 0.2 + growthScore * 0.25 + positioningIndex * 0.2,
  );

  return {
    competitiveness: {
      score: competitivenessScore, rank, total,
      label: compLabel,
      detail: `Ranks #${rank} of ${total} tracked companies by median total comp.`,
    },
    hiringVelocity: {
      score: hiringScore, deltaPct,
      label: hiringLabel,
      detail: prior > 0
        ? `${deltaPct >= 0 ? "+" : ""}${deltaPct}% submissions year-over-year (${recent} vs ${prior}).`
        : `${recent} submissions in the latest year.`,
    },
    growth: {
      score: growthScore,
      ladderVelocityPct: Math.round(ladderVelocity * 100),
      trendSlopePct: Math.round(trendSlope * 100),
      label: growthLabel,
      detail: `~${Math.round(ladderVelocity * 100)}% comp lift per rung, ${trendSlope >= 0 ? "+" : ""}${Math.round(trendSlope * 100)}% trend over the window.`,
    },
    positioning: {
      score: positioningIndex, vsMarketPct,
      label: positioningLabel,
      detail: `Median is ${vsMarketPct >= 0 ? "+" : ""}${vsMarketPct}% vs the cross-company market median.`,
    },
    overall,
  };
}
