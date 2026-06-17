"use client";
import { useState } from "react";
import { useMoney } from "@/lib/use-money";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { CHART_COLORS, ChartTooltip } from "@/components/ui/chart";

const COLORS = CHART_COLORS.series;

export function BreakdownChart({ data }: { data: { name: string; value: number }[] }) {
  const m = useMoney();
  const total = data.reduce((a, b) => a + b.value, 0);
  const [active, setActive] = useState<number | null>(null);

  return (
    <div className="flex items-center gap-6">
      <div className="w-44 h-44 relative shrink-0">
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data} dataKey="value" innerRadius={54} outerRadius={80}
              stroke="hsl(var(--canvas))" strokeWidth={2} paddingAngle={2}
              animationDuration={800} animationBegin={150}
              onMouseEnter={(_, i) => setActive(i)} onMouseLeave={() => setActive(null)}
            >
              {data.map((_, i) => (
                <Cell
                  key={i}
                  fill={COLORS[i % COLORS.length]}
                  opacity={active === null || active === i ? 1 : 0.4}
                  style={{ transition: "opacity 0.2s, transform 0.2s", transformOrigin: "center",
                    transform: active === i ? "scale(1.04)" : "scale(1)" }}
                />
              ))}
            </Pie>
            <Tooltip
              cursor={{ fill: "transparent" }}
              content={<ChartTooltip hideLabel format={(v) => m.compact(Number(v))} />}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="t-eyebrow">{active !== null ? data[active].name : "Avg total"}</span>
          <span className="text-lg num font-medium mt-1">
            {m.compact(active !== null ? data[active].value : total)}
          </span>
        </div>
      </div>
      <div className="flex-1 flex flex-col gap-2.5">
        {data.map((d, i) => (
          <button
            key={d.name}
            onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}
            className="flex items-center gap-2.5 text-sm text-left rounded-md px-1.5 py-1 -mx-1.5 hover:bg-elevated/50 transition-colors"
            style={{ opacity: active === null || active === i ? 1 : 0.55 }}
          >
            <span className="w-3 h-3 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />
            <span className="text-fg-muted flex-1">{d.name}</span>
            <span className="num text-fg font-medium">{m.compact(d.value)}</span>
            <span className="num text-fg-subtle w-10 text-right text-xs">{((d.value / total) * 100).toFixed(0)}%</span>
          </button>
        ))}
      </div>
    </div>
  );
}
