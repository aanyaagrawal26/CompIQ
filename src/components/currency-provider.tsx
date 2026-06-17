"use client";
import { CURRENCIES, detectCurrency, type CurrencyCode } from "@/lib/currency";
import { createContext, useContext, useEffect, useState } from "react";

interface Ctx {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
}

const CurrencyContext = createContext<Ctx | null>(null);

const STORAGE_KEY = "compiq.currency";

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("USD");
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage on mount, fall back to locale detection.
  useEffect(() => {
    const stored = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
    if (stored && stored in CURRENCIES) {
      setCurrencyState(stored as CurrencyCode);
    } else {
      // No saved preference → auto-detect from location (time zone) + locale.
      setCurrencyState(detectCurrency());
    }
    setHydrated(true);
  }, []);

  const setCurrency = (c: CurrencyCode) => {
    setCurrencyState(c);
    if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, c);
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency }}>
      <span data-currency={currency} data-hydrated={hydrated} className="contents">
        {children}
      </span>
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): Ctx {
  const ctx = useContext(CurrencyContext);
  if (!ctx) return { currency: "USD", setCurrency: () => {} };
  return ctx;
}
