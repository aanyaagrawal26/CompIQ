"use client";
import { CurrencySwitcher } from "@/components/currency-switcher";
import { Search, Command } from "lucide-react";

export function Topbar() {
  return (
    <header className="h-16 hairline-b px-6 flex items-center justify-between bg-canvas/40 backdrop-blur-md sticky top-0 z-20">
      <div className="flex items-center gap-3 max-w-md w-full">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-subtle" />
          <input
            placeholder="Search companies, levels, locations…"
            className="h-9 w-full rounded-lg border border-border bg-elevated/60 pl-9 pr-14 text-sm placeholder:text-fg-subtle
                       focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/30 transition-colors"
          />
          <kbd className="hidden md:flex absolute right-2.5 top-1/2 -translate-y-1/2 items-center gap-0.5 text-xs text-fg-subtle bg-canvas border border-border rounded px-1.5 py-0.5">
            <Command className="w-3 h-3" />K
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-1.5 text-xs text-fg-subtle">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 animate-ping" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-accent" />
          </span>
          Dataset live
        </div>
        <CurrencySwitcher />
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-secondary to-accent" aria-hidden />
      </div>
    </header>
  );
}
