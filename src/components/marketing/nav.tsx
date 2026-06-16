"use client";
import { BarChart3, ArrowRight } from "lucide-react";
import Link from "next/link";
import { CurrencySwitcher } from "@/components/currency-switcher";

export function MarketingNav() {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-xl bg-canvas/60 hairline-b">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-secondary flex items-center justify-center shadow-[0_4px_16px_-4px_hsl(var(--accent)/0.6)]">
            <BarChart3 className="w-4 h-4 text-canvas" strokeWidth={2.5} />
          </div>
          <span className="text-base font-semibold tracking-tight">CompIQ</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm text-fg-muted">
          <Link href="/explorer" className="hover:text-fg transition-colors">Explorer</Link>
          <Link href="/companies" className="hover:text-fg transition-colors">Companies</Link>
          <Link href="/levels" className="hover:text-fg transition-colors">Levels</Link>
          <Link href="/compare" className="hover:text-fg transition-colors">Compare</Link>
          <Link href="/simulator" className="hover:text-fg transition-colors">Simulator</Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <CurrencySwitcher />
          <Link
            href="/dashboard"
            className="hidden sm:inline-flex h-9 px-4 items-center gap-1.5 rounded-lg bg-accent text-canvas text-sm font-medium
                       shadow-[0_0_0_1px_hsl(var(--accent)/0.4),0_8px_24px_-8px_hsl(var(--accent)/0.6)] hover:bg-accent/90 transition-colors"
          >
            Open dashboard <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
