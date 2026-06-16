/**
 * Currency catalog + conversion service.
 *
 * Rates are USD-relative reference rates. In production these come from a
 * cached FX feed (e.g. exchangerate.host) refreshed hourly with a service
 * worker; here they're frozen for determinism. The shape is identical so
 * the call sites don't change when we swap.
 */

export type CurrencyCode = "USD" | "INR" | "EUR" | "GBP" | "SGD" | "AED" | "JPY" | "CAD" | "AUD";

export interface Currency {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
  // Units of this currency per 1 USD
  rate: number;
  // For compact display: how to split (e.g. INR uses lakh/crore)
  numberSystem: "western" | "indian";
}

export const CURRENCIES: Record<CurrencyCode, Currency> = {
  USD: { code: "USD", symbol: "$",   name: "US Dollar",        locale: "en-US",  rate: 1,      numberSystem: "western" },
  INR: { code: "INR", symbol: "₹",   name: "Indian Rupee",     locale: "en-IN",  rate: 83.5,   numberSystem: "indian"  },
  EUR: { code: "EUR", symbol: "€",   name: "Euro",             locale: "en-IE",  rate: 0.92,   numberSystem: "western" },
  GBP: { code: "GBP", symbol: "£",   name: "British Pound",    locale: "en-GB",  rate: 0.78,   numberSystem: "western" },
  SGD: { code: "SGD", symbol: "S$",  name: "Singapore Dollar", locale: "en-SG",  rate: 1.34,   numberSystem: "western" },
  AED: { code: "AED", symbol: "د.إ", name: "UAE Dirham",       locale: "en-AE",  rate: 3.67,   numberSystem: "western" },
  JPY: { code: "JPY", symbol: "¥",   name: "Japanese Yen",     locale: "ja-JP",  rate: 156.5,  numberSystem: "western" },
  CAD: { code: "CAD", symbol: "C$",  name: "Canadian Dollar",  locale: "en-CA",  rate: 1.37,   numberSystem: "western" },
  AUD: { code: "AUD", symbol: "A$",  name: "Australian Dollar",locale: "en-AU",  rate: 1.50,   numberSystem: "western" },
};

export const CURRENCY_LIST: Currency[] = Object.values(CURRENCIES);

/** Convert an amount stored in USD to the target currency. */
export function convertFromUSD(amountUSD: number, target: CurrencyCode): number {
  return amountUSD * CURRENCIES[target].rate;
}

/** Locale → default currency guess, used the first time a user lands. */
export function detectCurrencyFromLocale(locale: string | undefined): CurrencyCode {
  if (!locale) return "USD";
  const lower = locale.toLowerCase();
  if (lower.startsWith("en-in") || lower.includes("hi") || lower.endsWith("-in")) return "INR";
  if (lower.endsWith("-gb") || lower.includes("en-gb")) return "GBP";
  if (lower.endsWith("-sg")) return "SGD";
  if (lower.endsWith("-ae")) return "AED";
  if (lower.endsWith("-jp") || lower.startsWith("ja")) return "JPY";
  if (lower.endsWith("-ca")) return "CAD";
  if (lower.endsWith("-au")) return "AUD";
  if (
    lower.endsWith("-fr") || lower.endsWith("-de") || lower.endsWith("-es") ||
    lower.endsWith("-it") || lower.endsWith("-nl") || lower.endsWith("-ie") ||
    lower.endsWith("-pt") || lower.endsWith("-fi") || lower.endsWith("-be")
  ) return "EUR";
  return "USD";
}

/** Compact formatter — auto-picks Indian (Lakh/Crore) vs Western (k/M) numbering. */
export function fmtCompact(amountUSD: number, target: CurrencyCode = "USD"): string {
  if (!Number.isFinite(amountUSD)) return "—";
  const cur = CURRENCIES[target];
  const n = amountUSD * cur.rate;

  if (cur.numberSystem === "indian") {
    if (n >= 1e7) return `${cur.symbol}${(n / 1e7).toFixed(n >= 1e8 ? 0 : 2)}Cr`;
    if (n >= 1e5) return `${cur.symbol}${(n / 1e5).toFixed(n >= 1e6 ? 0 : 1)}L`;
    return `${cur.symbol}${Math.round(n).toLocaleString(cur.locale)}`;
  }
  if (n >= 1_000_000) return `${cur.symbol}${(n / 1_000_000).toFixed(n >= 10_000_000 ? 1 : 2)}M`;
  if (n >= 1_000) return `${cur.symbol}${(n / 1_000).toFixed(0)}k`;
  return `${cur.symbol}${Math.round(n)}`;
}

export function fmtFull(amountUSD: number, target: CurrencyCode = "USD"): string {
  if (!Number.isFinite(amountUSD)) return "—";
  const cur = CURRENCIES[target];
  return `${cur.symbol}${Math.round(amountUSD * cur.rate).toLocaleString(cur.locale)}`;
}

export function fmtPct(n: number, digits = 0) {
  return `${n >= 0 ? "+" : ""}${n.toFixed(digits)}%`;
}
