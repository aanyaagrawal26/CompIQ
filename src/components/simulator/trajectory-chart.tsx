"use client";
import { useMoney } from "@/lib/use-money";
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceDot,
} from "recharts";
import { axisProps, gridProps, ChartTooltip, ChartFrame } from "@/components/ui/chart";
import type { ScenarioResult } from "@/lib/simulator";

const COLORS: Record<string, string> = {
  stay:       "hsl(245 80% 72%)",
  switch:     "hsl(38 92% 56%)",
  accelerate: "hsl(158 64% 52%)",
};

const LABELS: Record<string, string> = {
  stay: "Stay", switch: "Switch", accelerate: "Accelerate",
};

export function TrajectoryChart({ scenarios }: { scenarios: ScenarioResult[] }) {
  const m = useMoney();

  // Merge into a single time-indexed series for Recharts
  const years = scenarios[0]?.series.map((p) => p.year) ?? [];
  const data = years.map((year) => {
    const row: Record<string, number> = { year };
    for (const s of scenarios) {
      const pt = s.series.find((p) => p.year === year);
      if (pt) row[s.id] = pt.total;
    }
    return row;
  });

  return (
    <ChartFrame height="h-80" className="-mx-2">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 12, right: 16, bottom: 4, left: 8 }}>
          <defs>
            {scenarios.map((s) => (
              <linearGradient key={s.id} id={`line-${s.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={COLORS[s.id]} stopOpacity={1} />
                <stop offset="100%" stopColor={COLORS[s.id]} stopOpacity={0.5} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid {...gridProps} strokeDasharray="2 4" />
          <XAxis {...axisProps} dataKey="year" tickFormatter={(v: number) => (v === 0 ? "Today" : `+${v}y`)} />
          <YAxis {...axisProps} tickFormatter={(v: number) => m.compact(v)} width={64} />
          <Tooltip
            cursor={{ stroke: "hsl(var(--accent))", strokeOpacity: 0.3, strokeDasharray: "3 3" }}
            content={
              <ChartTooltip
                format={(v) => m.compact(Number(v))}
                labelFormat={(l) => (Number(l) === 0 ? "Today" : `Year +${l}`)}
              />
            }
          />
          {scenarios.map((s) => (
            <Line
              key={s.id}
              type="monotone"
              dataKey={s.id}
              name={LABELS[s.id] ?? s.label ?? s.id}
              stroke={`url(#line-${s.id})`}
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, strokeWidth: 2, stroke: "hsl(var(--canvas))" }}
              animationDuration={1000}
            />
          ))}

          {/* Milestones */}
          {scenarios.flatMap((s) =>
            s.series
              .filter((p) => p.event)
              .map((p) => (
                <ReferenceDot
                  key={`${s.id}-${p.year}`}
                  x={p.year}
                  y={p.total}
                  r={4}
                  fill={COLORS[s.id]}
                  stroke="hsl(var(--canvas))"
                  strokeWidth={2}
                />
              )),
          )}
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
