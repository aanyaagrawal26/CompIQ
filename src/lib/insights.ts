/**
 * Templated AI analyst — deterministic generator that produces compensation
 * commentary from structured inputs. Same call signature an LLM endpoint
 * would have, so we can swap in a real model later.
 */

import { fmtCompact, fmtPct, type CurrencyCode } from "./currency";

export interface ComparisonInput {
  a: { company: string; level: string; location: string; base: number; bonus: number; equity: number; total: number };
  b: { company: string; level: string; location: string; base: number; bonus: number; equity: number; total: number };
}

export function compareInsights(input: ComparisonInput, currency: CurrencyCode = "USD"): string[] {
  const { a, b } = input;
  const totalGap = ((b.total - a.total) / a.total) * 100;
  const equityGap = ((b.equity - a.equity) / Math.max(1, a.equity)) * 100;
  const baseGap = ((b.base - a.base) / a.base) * 100;

  const winner = totalGap > 0 ? b : a;
  const loser = totalGap > 0 ? a : b;
  const absGap = Math.abs(totalGap);

  const out: string[] = [];

  out.push(
    `${winner.company} ${winner.level} pays ${fmtPct(absGap, 1)} more in total compensation than ${loser.company} ${loser.level} in ${winner.location}.`,
  );

  if (Math.abs(equityGap) > 20) {
    out.push(
      `Most of the difference comes from equity — ${b.company}'s grant is ${fmtPct(equityGap, 0)} versus ${a.company} (${fmtCompact(b.equity, currency)} vs ${fmtCompact(a.equity, currency)} annualized).`,
    );
  } else if (Math.abs(baseGap) > 12) {
    out.push(
      `Base salary drives most of the gap (${fmtPct(baseGap, 0)}), with equity and bonus broadly comparable.`,
    );
  } else {
    out.push(
      `The packages are structurally similar — the gap is spread across base, bonus, and equity rather than concentrated.`,
    );
  }

  if (a.location !== b.location) {
    out.push(
      `Cross-location: ${a.location} vs ${b.location}. Cost-of-living differences likely shift real take-home meaningfully.`,
    );
  }

  const aEquityShare = a.equity / a.total;
  const bEquityShare = b.equity / b.total;
  if (Math.abs(aEquityShare - bEquityShare) > 0.12) {
    const heavier = aEquityShare > bEquityShare ? a : b;
    const lighter = aEquityShare > bEquityShare ? b : a;
    out.push(
      `${heavier.company} is more equity-weighted (${(Math.max(aEquityShare, bEquityShare) * 100).toFixed(0)}% of total) — higher upside, more variance. ${lighter.company} is more predictable cash.`,
    );
  }

  return out;
}

/* ─── Per-company narrative ──────────────────────────────────────────────── */

export interface CompanyInsightInput {
  name: string;
  median: number;
  p25: number;
  p90: number;
  topLocation: { city: string; p50: number } | null;
  bottomLocation: { city: string; p50: number } | null;
  ladder: { name: string; rank: number; p50: number }[];
  marketMedian: number;
  equityShare: number; // 0-1
}

export function companyNarrative(input: CompanyInsightInput, currency: CurrencyCode = "USD"): string[] {
  const out: string[] = [];

  out.push(
    `${input.name} median total compensation is ${fmtCompact(input.median, currency)} — ` +
    (input.median > input.marketMedian
      ? `${fmtPct(((input.median - input.marketMedian) / input.marketMedian) * 100, 0)} above the cross-company median of ${fmtCompact(input.marketMedian, currency)}.`
      : `${fmtPct(((input.marketMedian - input.median) / input.marketMedian) * 100, 0)} below the cross-company median.`),
  );

  if (input.ladder.length > 1) {
    const first = input.ladder[0];
    const last = input.ladder[input.ladder.length - 1];
    const mult = last.p50 / Math.max(1, first.p50);
    out.push(
      `The ${first.name}→${last.name} progression scales total comp ${mult.toFixed(1)}× — ${fmtCompact(first.p50, currency)} at the entry rung, ${fmtCompact(last.p50, currency)} at the top.`,
    );
  }

  if (input.topLocation && input.bottomLocation && input.topLocation.city !== input.bottomLocation.city) {
    const gap = ((input.topLocation.p50 - input.bottomLocation.p50) / input.bottomLocation.p50) * 100;
    out.push(
      `Top-paying location is ${input.topLocation.city} at ${fmtCompact(input.topLocation.p50, currency)} — ${fmtPct(gap, 0)} above ${input.bottomLocation.city}. Cost-of-living differences explain a meaningful chunk of that.`,
    );
  }

  if (input.equityShare > 0.4) {
    out.push(
      `Equity dominates the package — ${(input.equityShare * 100).toFixed(0)}% of total comp. Upside-skewed but variance is real if the stock moves sideways.`,
    );
  } else if (input.equityShare < 0.15) {
    out.push(
      `Cash-heavy structure — only ${(input.equityShare * 100).toFixed(0)}% equity. Predictable take-home, limited upside.`,
    );
  } else {
    out.push(
      `Balanced base/equity mix (${(input.equityShare * 100).toFixed(0)}% equity) — a middle-ground risk profile.`,
    );
  }

  const spread = input.p90 / Math.max(1, input.p25);
  if (spread > 4) {
    out.push(`Wide P90/P25 spread (${spread.toFixed(1)}×) — top performers earn dramatically more than the bottom quartile here.`);
  }

  return out;
}

export function companyInsight(name: string, p50: number, topLocation: string, currency: CurrencyCode = "USD"): string {
  return `${name} median total compensation lands at ${fmtCompact(p50, currency)}, with ${topLocation} as the top-paying location.`;
}
