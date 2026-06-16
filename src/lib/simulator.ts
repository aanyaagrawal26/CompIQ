/**
 * Career trajectory simulator.
 *
 * Given a starting position (company, level, location, current TC) and a
 * ladder of {level, p50}, projects compensation forward year-by-year under
 * three scenarios:
 *
 *   stay        — promotion every ~3.5y at current company. Modest in-band growth.
 *   switch      — switches companies every ~2.5y. Larger external jumps.
 *   accelerate  — high-performer path: ~2y promo cadence, generous in-band growth.
 *
 * Output is a series suitable for plotting + a set of milestone events.
 */

export interface LadderRung {
  rank: number;
  name: string;
  p50: number; // USD, market median TC at this rank
}

export interface ScenarioPoint {
  year: number;
  total: number;
  levelName: string;
  rank: number;
  event?: "promotion" | "switch";
}

export interface ScenarioResult {
  id: ScenarioId;
  label: string;
  description: string;
  series: ScenarioPoint[];
  fiveYear: number;
  tenYear: number;
  finalLevel: string;
}

export type ScenarioId = "stay" | "switch" | "accelerate";

interface SimInput {
  startTotal: number;
  startRank: number;
  ladder: LadderRung[];
  years: number;
}

const SCENARIOS: Record<ScenarioId, {
  label: string;
  description: string;
  promoEveryYears: number;
  inBandGrowth: number;   // annual % growth between promotions
  promoBump: number;      // % bump on promotion (multiplied with rung delta)
  externalEveryYears?: number; // 0 means no external switches
  externalBump?: number;
}> = {
  stay: {
    label: "Stay & climb",
    description: "Promotion every ~3.5y at the current company. Steady in-band growth in between.",
    promoEveryYears: 3.5,
    inBandGrowth: 0.06,
    promoBump: 0.85,
  },
  switch: {
    label: "Strategic switching",
    description: "Switch companies every ~2.5y. Larger external jumps, slower in-band growth.",
    promoEveryYears: 4,
    inBandGrowth: 0.04,
    promoBump: 0.7,
    externalEveryYears: 2.5,
    externalBump: 0.22,
  },
  accelerate: {
    label: "Top performer",
    description: "Two-year promo cadence. Aggressive in-band growth. Lands at higher levels faster.",
    promoEveryYears: 2,
    inBandGrowth: 0.10,
    promoBump: 1.0,
  },
};

function rungAt(ladder: LadderRung[], rank: number): LadderRung | undefined {
  return ladder.find((r) => r.rank === rank);
}

function simulate(scenarioId: ScenarioId, input: SimInput): ScenarioResult {
  const cfg = SCENARIOS[scenarioId];
  const series: ScenarioPoint[] = [];

  let currentRank = input.startRank;
  let total = input.startTotal;
  let yearsSinceLastPromo = 0;
  let yearsSinceLastSwitch = 0;

  // Starting point
  const startRung = rungAt(input.ladder, currentRank);
  series.push({
    year: 0,
    total: Math.round(total),
    levelName: startRung?.name ?? `Rank ${currentRank}`,
    rank: currentRank,
  });

  for (let year = 1; year <= input.years; year++) {
    yearsSinceLastPromo++;
    yearsSinceLastSwitch++;
    let event: ScenarioPoint["event"];

    // In-band growth
    total = total * (1 + cfg.inBandGrowth);

    // External switch (scenario: switch only)
    if (cfg.externalEveryYears && yearsSinceLastSwitch >= cfg.externalEveryYears) {
      total = total * (1 + (cfg.externalBump ?? 0));
      yearsSinceLastSwitch = 0;
      event = "switch";
    }

    // Promotion
    if (yearsSinceLastPromo >= cfg.promoEveryYears) {
      const nextRung = rungAt(input.ladder, currentRank + 1);
      const currRung = rungAt(input.ladder, currentRank);
      if (nextRung && currRung) {
        // Bump partway from current rung's p50 toward next rung's p50, weighted.
        const target = currRung.p50 + (nextRung.p50 - currRung.p50) * cfg.promoBump;
        total = Math.max(total, target);
        currentRank += 1;
        yearsSinceLastPromo = 0;
        event = event ?? "promotion";
      } else {
        // Top of ladder — accelerate in-band growth instead.
        total = total * 1.03;
      }
    }

    const rung = rungAt(input.ladder, currentRank);
    series.push({
      year,
      total: Math.round(total),
      levelName: rung?.name ?? `Rank ${currentRank}`,
      rank: currentRank,
      event,
    });
  }

  return {
    id: scenarioId,
    label: cfg.label,
    description: cfg.description,
    series,
    fiveYear: series.find((p) => p.year === 5)?.total ?? Math.round(total),
    tenYear: series[series.length - 1]?.total ?? Math.round(total),
    finalLevel: series[series.length - 1]?.levelName ?? "—",
  };
}

export function simulateAll(input: SimInput): ScenarioResult[] {
  return (Object.keys(SCENARIOS) as ScenarioId[]).map((id) => simulate(id, input));
}
