/**
 * Rule-based AI coaching engines. Deterministic generators with the same shape
 * a real LLM endpoint would return, so they can be swapped for a model later
 * without touching call sites. Powers the Negotiation Coach, Offer Evaluator,
 * Promotion Readiness, and Career Growth surfaces.
 */

import { fmtCompact, fmtPct, type CurrencyCode } from "./currency";

export interface CoachInput {
  offerTotal: number;
  base: number;
  bonus: number;
  equity: number;
  yoe: number;
  levelYoeMin: number;
  levelYoeMax: number;
  marketP50: number;
  marketP75: number;
  marketP90: number;
  percentile: number;
  score: number;
  targetLow: number;
  targetHigh: number;
}

export interface CoachTip {
  tactic: string;
  detail: string;
  tone: "push" | "leverage" | "hold" | "info";
}

/** Negotiation playbook — concrete talking points derived from the gap analysis. */
export function negotiationPlaybook(i: CoachInput, currency: CurrencyCode = "USD"): CoachTip[] {
  const fc = (n: number) => fmtCompact(n, currency);
  const tips: CoachTip[] = [];
  const gapToP75 = i.marketP75 - i.offerTotal;

  if (gapToP75 > 0) {
    tips.push({
      tactic: `Anchor to ${fc(i.targetHigh)}`,
      detail: `You're ${fc(gapToP75)} below market P75. Open the conversation at the top of your target band and let them negotiate down toward ${fc(i.targetLow)}.`,
      tone: "push",
    });
  } else {
    tips.push({
      tactic: "You're already strong on cash",
      detail: `Offer clears market P75 (${fc(i.marketP75)}). Shift the ask toward equity refreshers or a sign-on rather than base.`,
      tone: "hold",
    });
  }

  if (i.yoe < i.levelYoeMin) {
    tips.push({
      tactic: "Lean on velocity",
      detail: `At ${i.yoe}y you're below this level's typical ${i.levelYoeMin}-${i.levelYoeMax}y band — frame it as being ahead of schedule and worth a band-topping offer.`,
      tone: "leverage",
    });
  } else if (i.yoe > i.levelYoeMax) {
    tips.push({
      tactic: "Target the next level",
      detail: `${i.yoe}y exceeds this level's ${i.levelYoeMin}-${i.levelYoeMax}y band. Make the case for a level bump rather than maxing this one.`,
      tone: "leverage",
    });
  }

  const equityShare = i.equity / Math.max(1, i.offerTotal);
  if (equityShare < 0.18) {
    tips.push({
      tactic: "Ask for an equity refresh",
      detail: `Equity is only ${(equityShare * 100).toFixed(0)}% of your package — light versus market. A larger grant is often the easiest lever for recruiters to pull.`,
      tone: "leverage",
    });
  }

  tips.push({
    tactic: "Get a competing signal",
    detail: i.percentile < 50
      ? `At the ${i.percentile}th percentile, a second offer is your strongest lever — even an early-stage interview loop changes the conversation.`
      : `You're at the ${i.percentile}th percentile. A competing offer can still unlock a sign-on or accelerated refresh.`,
    tone: "info",
  });

  return tips;
}

export interface ReadinessResult {
  readiness: number; // 0-100
  label: string;
  signals: { text: string; positive: boolean }[];
}

/** Promotion readiness — how ready the profile looks for the next level. */
export function promotionReadiness(i: CoachInput): ReadinessResult {
  let r = 50;
  const signals: { text: string; positive: boolean }[] = [];

  // Experience relative to band
  if (i.yoe > i.levelYoeMax) {
    r += 22;
    signals.push({ text: `${i.yoe}y experience exceeds this level's ${i.levelYoeMin}-${i.levelYoeMax}y band`, positive: true });
  } else if (i.yoe >= (i.levelYoeMin + i.levelYoeMax) / 2) {
    r += 10;
    signals.push({ text: `Experience sits in the upper half of the level band`, positive: true });
  } else {
    r -= 8;
    signals.push({ text: `Still building tenure within the level band`, positive: false });
  }

  // Market percentile as proxy for impact recognition
  if (i.percentile >= 75) {
    r += 18;
    signals.push({ text: `Comp at the ${i.percentile}th percentile signals high org trust`, positive: true });
  } else if (i.percentile >= 50) {
    r += 6;
    signals.push({ text: `Comp around median — solid but not yet a standout signal`, positive: true });
  } else {
    r -= 10;
    signals.push({ text: `Below-median comp can slow promo momentum — worth addressing first`, positive: false });
  }

  // Overall offer health
  if (i.score >= 80) {
    r += 8;
    signals.push({ text: `Strong overall comp health (${i.score}/100)`, positive: true });
  }

  r = Math.max(2, Math.min(98, Math.round(r)));
  const label =
    r >= 80 ? "Ready now — make the case" :
    r >= 60 ? "On track — 6-12 months out" :
    r >= 40 ? "Building — focus on scope" : "Early — invest in impact";

  return { readiness: r, label, signals };
}

export interface GrowthResult {
  years: { year: number; total: number }[];
  cagr: number;
  headline: string;
}

/** Career growth predictor — projects comp forward from current offer. */
export function careerGrowth(offerTotal: number, percentile: number, currency: CurrencyCode = "USD"): GrowthResult {
  // Higher percentile profiles tend to be on steeper trajectories.
  const annual = percentile >= 75 ? 0.11 : percentile >= 50 ? 0.08 : 0.06;
  const years = Array.from({ length: 6 }, (_, y) => ({
    year: y,
    total: Math.round(offerTotal * Math.pow(1 + annual, y)),
  }));
  const final = years[years.length - 1].total;
  return {
    years,
    cagr: annual * 100,
    headline: `At a ${fmtPct(annual * 100, 0)} blended trajectory, you'd reach ${fmtCompact(final, currency)} in 5 years — ${fmtPct(((final - offerTotal) / offerTotal) * 100, 0)} over today.`,
  };
}
