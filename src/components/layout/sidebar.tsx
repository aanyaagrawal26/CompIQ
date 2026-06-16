"use client";
import { cn } from "@/lib/utils";
import {
  BarChart3, Building2, GitCompare, Layers, LayoutDashboard, LineChart, Sparkles, TableProperties,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/explorer", label: "Explorer", icon: TableProperties },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/levels", label: "Levels", icon: Layers },
  { href: "/compare", label: "Compare offers", icon: GitCompare },
  { href: "/simulator", label: "Career simulator", icon: LineChart },
  { href: "/health-score", label: "Health score", icon: Sparkles },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-border bg-canvas/60 backdrop-blur-md">
      <Link href="/" className="px-4 h-16 flex items-center gap-2.5 hairline-b group">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-secondary flex items-center justify-center shadow-[0_4px_16px_-4px_hsl(var(--accent)/0.6)]">
          <BarChart3 className="w-4 h-4 text-canvas" strokeWidth={2.5} />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-base font-semibold tracking-tight group-hover:text-accent transition-colors">CompIQ</span>
          <span className="text-xs text-fg-subtle">Compensation intelligence</span>
        </div>
      </Link>

      <nav className="flex-1 px-2.5 py-3 flex flex-col gap-0.5">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-elevated text-fg shadow-[0_0_0_1px_hsl(var(--border))_inset]"
                  : "text-fg-muted hover:text-fg hover:bg-elevated/60",
              )}
            >
              <Icon className={cn("w-4 h-4", active ? "text-accent" : "text-fg-subtle group-hover:text-fg-muted")} strokeWidth={2} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 hairline-t">
        <div className="rounded-xl border border-border bg-elevated/60 p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-accent font-medium">
            <Sparkles className="w-3 h-3" /> Live dataset
          </div>
          <p className="text-xs text-fg-muted mt-2 leading-snug">
            4,292 verified entries across 7 companies, refreshed daily.
          </p>
        </div>
      </div>
    </aside>
  );
}
