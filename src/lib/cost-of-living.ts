/**
 * Cost-of-living & purchasing-power intelligence.
 *
 * `index` is a cost-of-living index normalized so San Francisco = 100. It
 * bundles housing, goods, and services into a single relative figure — the
 * kind of number Numbeo/Mercer publish. `currency` is the local display
 * currency for that city so comp can be shown the way a local would read it.
 *
 * Numbers are reference values held constant for determinism; in production
 * they'd come from a cached COL feed, identical shape so call sites don't move.
 */

import type { CurrencyCode } from "./currency";

export interface City {
  id: string;
  name: string;
  country: string;
  flag: string;
  index: number; // cost-of-living index, SF = 100
  currency: CurrencyCode;
}

export const CITIES: City[] = [
  { id: "sf",        name: "San Francisco", country: "United States", flag: "🇺🇸", index: 100, currency: "USD" },
  { id: "nyc",       name: "New York",      country: "United States", flag: "🇺🇸", index: 95,  currency: "USD" },
  { id: "seattle",   name: "Seattle",       country: "United States", flag: "🇺🇸", index: 84,  currency: "USD" },
  { id: "austin",    name: "Austin",        country: "United States", flag: "🇺🇸", index: 71,  currency: "USD" },
  { id: "london",    name: "London",        country: "United Kingdom",flag: "🇬🇧", index: 82,  currency: "GBP" },
  { id: "berlin",    name: "Berlin",        country: "Germany",       flag: "🇩🇪", index: 68,  currency: "EUR" },
  { id: "amsterdam", name: "Amsterdam",     country: "Netherlands",   flag: "🇳🇱", index: 72,  currency: "EUR" },
  { id: "dublin",    name: "Dublin",        country: "Ireland",       flag: "🇮🇪", index: 78,  currency: "EUR" },
  { id: "singapore", name: "Singapore",     country: "Singapore",     flag: "🇸🇬", index: 81,  currency: "SGD" },
  { id: "dubai",     name: "Dubai",         country: "UAE",           flag: "🇦🇪", index: 67,  currency: "AED" },
  { id: "toronto",   name: "Toronto",       country: "Canada",        flag: "🇨🇦", index: 74,  currency: "CAD" },
  { id: "sydney",    name: "Sydney",        country: "Australia",     flag: "🇦🇺", index: 79,  currency: "AUD" },
  { id: "tokyo",     name: "Tokyo",         country: "Japan",         flag: "🇯🇵", index: 70,  currency: "JPY" },
  { id: "bangalore", name: "Bangalore",     country: "India",         flag: "🇮🇳", index: 34,  currency: "INR" },
  { id: "hyderabad", name: "Hyderabad",     country: "India",         flag: "🇮🇳", index: 30,  currency: "INR" },
  { id: "gurgaon",   name: "Gurgaon",       country: "India",         flag: "🇮🇳", index: 32,  currency: "INR" },
  { id: "mumbai",    name: "Mumbai",        country: "India",         flag: "🇮🇳", index: 38,  currency: "INR" },
];

export const CITY_MAP: Record<string, City> = Object.fromEntries(
  CITIES.map((c) => [c.id, c]),
);

export function getCity(id: string): City {
  return CITY_MAP[id] ?? CITIES[0];
}

/**
 * Convert a USD compensation in `from` city into the nominal USD comp that
 * preserves the same purchasing power in `to` city. (Scaled purely by the COL
 * index ratio — currency display is layered on top by the formatter.)
 */
export function equivalentComp(amountUSD: number, fromId: string, toId: string): number {
  const from = getCity(fromId);
  const to = getCity(toId);
  return amountUSD * (to.index / from.index);
}

/**
 * Purchasing-power delta: how much further the same nominal pay goes in `to`
 * vs `from`. Positive = money goes further (cheaper city). Used for the
 * "your purchasing power is X% higher in Bangalore" insight.
 */
export function purchasingPowerDelta(fromId: string, toId: string): number {
  const from = getCity(fromId);
  const to = getCity(toId);
  return Math.round((from.index / to.index - 1) * 100);
}

/** Human, AI-style insight comparing purchasing power between two cities. */
export function purchasingPowerInsight(fromId: string, toId: string): string {
  const from = getCity(fromId);
  const to = getCity(toId);
  const delta = purchasingPowerDelta(fromId, toId);
  if (Math.abs(delta) < 3) {
    return `Your purchasing power is roughly equivalent in ${to.name} and ${from.name}.`;
  }
  if (delta > 0) {
    return `Your purchasing power is ${delta}% higher in ${to.name} than ${from.name} — the same pay stretches noticeably further.`;
  }
  return `Your purchasing power is ${Math.abs(delta)}% lower in ${to.name} than ${from.name} — you'd need a higher nominal package to break even.`;
}
