"use client";
import { CurrencySwitcher } from "@/components/currency-switcher";
import { MobileNav } from "@/components/layout/mobile-nav";
import { GlobalSearch } from "@/components/layout/global-search";

export function Topbar() {
  return (
    <header className="h-16 hairline-b px-4 sm:px-6 flex items-center justify-between gap-3 bg-canvas/40 backdrop-blur-md sticky top-0 z-20">
      <div className="flex items-center gap-3 max-w-md w-full">
        <MobileNav />
        <GlobalSearch />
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
