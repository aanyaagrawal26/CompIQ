/**
 * Location-adjusted "effective compensation".
 *
 * The DB stores a per-location `costIndex` (a USD cost multiplier relative to a
 * ~1.0 baseline — e.g. SF Bay = 1.6, Bangalore = 0.35). Effective comp divides
 * nominal total comp by that index, normalizing every offer to the same
 * purchasing-power baseline so two offers in different cities are comparable on
 * what the money actually buys — not just the headline number.
 */

/** Purchasing-power-normalized comp (baseline costIndex = 1.0). */
export function effectiveComp(totalUSD: number, costIndex: number): number {
  return Math.round(totalUSD / Math.max(0.1, costIndex || 1));
}

/**
 * How much further `b`'s effective comp goes vs `a`'s, as a signed percent.
 * Positive = b has more real purchasing power.
 */
export function effectiveDelta(effectiveA: number, effectiveB: number): number {
  if (effectiveA <= 0) return 0;
  return Math.round((effectiveB / effectiveA - 1) * 100);
}

/** Human, AI-style insight contrasting the real value of two offers. */
export function purchasingPowerInsight(
  a: { company: string; location: string; effective: number; total: number },
  b: { company: string; location: string; effective: number; total: number },
): string {
  const delta = effectiveDelta(a.effective, b.effective);
  const nominalWinner = b.total > a.total ? b : a;
  const realWinner = b.effective > a.effective ? b : a;

  if (Math.abs(delta) < 3) {
    return `After adjusting for cost of living, ${a.company} (${a.location}) and ${b.company} (${b.location}) deliver roughly equal real compensation.`;
  }

  const mag = Math.abs(delta);
  const base = `${realWinner.company} in ${realWinner.location} delivers ${mag}% more real purchasing power once cost of living is factored in.`;

  // Headline flips when the nominally-bigger offer loses on adjusted value.
  if (nominalWinner.company !== realWinner.company) {
    return `${base} ${nominalWinner.company}'s package is larger on paper, but ${realWinner.company} wins on what the money actually buys.`;
  }
  return base;
}
