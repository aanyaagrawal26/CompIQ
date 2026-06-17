"use client";
import { cn } from "@/lib/utils";
import { useMoney } from "@/lib/use-money";
import { ArrowUpRight } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/ui/motion";
import type { ScenarioResult } from "@/lib/simulator";

const COLORS: Record<string, string> = {
  stay:       "hsl(245 80% 72%)",
  switch:     "hsl(38 92% 56%)",
  accelerate: "hsl(158 64% 52%)",
};

export function ScenarioCards({
  scenarios, startTotal,
}: {
  scenarios: ScenarioResult[];
  startTotal: number;
}) {
  const m = useMoney();
  return (
    <Stagger className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {scenarios.map((s) => {
        const growth = ((s.tenYear - startTotal) / Math.max(1, startTotal)) * 100;
        const color = COLORS[s.id];
        return (
          <StaggerItem
            key={s.id}
            className={cn(
              "lift rounded-2xl border bg-panel/60 p-5 transition-colors h-full",
              "border-border hover:border-accent/30",
            )}
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
              <span className="t-h3 text-base">{s.label}</span>
            </div>
            <p className="text-sm text-fg-muted leading-relaxed mb-5 min-h-[2.5em]">{s.description}</p>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <div className="t-eyebrow">+5y</div>
                <div className="t-metric text-xl mt-1.5">{m.compact(s.fiveYear)}</div>
              </div>
              <div>
                <div className="t-eyebrow">+10y</div>
                <div className="t-metric text-xl mt-1.5" style={{ color }}>{m.compact(s.tenYear)}</div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 hairline-t">
              <div className="text-sm text-fg-muted">Final level</div>
              <div className="text-sm font-medium">{s.finalLevel}</div>
            </div>
            <div className="flex items-center justify-between pt-2">
              <div className="text-sm text-fg-muted">10y growth</div>
              <div className="text-sm font-medium flex items-center gap-1" style={{ color }}>
                <ArrowUpRight className="w-3.5 h-3.5" />
                +{growth.toFixed(0)}%
              </div>
            </div>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}
