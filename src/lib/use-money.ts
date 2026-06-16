"use client";
import { useCurrency } from "@/components/currency-provider";
import { fmtCompact, fmtFull } from "@/lib/currency";

/**
 * Reactive money formatters bound to the user's chosen display currency.
 *
 *   const m = useMoney();
 *   <span>{m.compact(salary.totalComp)}</span>
 */
export function useMoney() {
  const { currency } = useCurrency();
  return {
    currency,
    compact: (usd: number) => fmtCompact(usd, currency),
    full: (usd: number) => fmtFull(usd, currency),
  };
}
