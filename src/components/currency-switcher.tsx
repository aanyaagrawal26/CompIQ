"use client";
import { useCurrency } from "@/components/currency-provider";
import { CURRENCY_LIST, type CurrencyCode } from "@/lib/currency";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function CurrencySwitcher() {
  const { currency, setCurrency } = useCurrency();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-border bg-elevated/70
                   text-sm text-fg hover:bg-elevated transition-colors
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        aria-expanded={open}
      >
        <Globe className="w-3.5 h-3.5 text-fg-subtle" />
        <span className="num font-medium">{currency}</span>
        <ChevronDown className="w-3 h-3 text-fg-subtle" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-64 rounded-xl border border-border bg-panel/95 backdrop-blur-xl shadow-2xl z-50 p-1.5 animate-in">
          <div className="text-2xs uppercase tracking-wider text-fg-subtle px-2 py-1.5">Display currency</div>
          <div className="max-h-72 overflow-auto">
            {CURRENCY_LIST.map((c) => (
              <button
                key={c.code}
                onClick={() => { setCurrency(c.code as CurrencyCode); setOpen(false); }}
                className="w-full flex items-center gap-3 px-2 py-2 rounded-md text-sm hover:bg-elevated/70 transition-colors text-left"
              >
                <span className="w-7 text-center num font-medium text-fg">{c.symbol}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm">{c.name}</div>
                  <div className="text-xs text-fg-subtle">{c.code} · 1 USD ≈ {c.rate.toFixed(c.rate < 5 ? 2 : 1)}</div>
                </div>
                {currency === c.code && <Check className="w-3.5 h-3.5 text-accent" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
