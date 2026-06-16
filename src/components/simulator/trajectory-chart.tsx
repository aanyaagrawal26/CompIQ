"use client";
import { useMoney } from "@/lib/use-money";
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceDot,
} from "recharts";
import type { ScenarioResult } from "@/lib/simulator";

const COLORS: Record<string, string> = {
  stay:       "hsl(245 80% 72%)",
  switch:     "hsl(38 92% 56%)",
  accelerate: "hsl(158 64% 52%)",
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
    <div className="h-80 -mx-2">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 12, right: 16, bottom: 4, left: 8 }}>
          <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
          <XAxis
            dataKey="year"
            stroke="hsl(var(--fg-subtle))"
            fontSize={12}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => (v === 0 ? "Today" : `+${v}y`)}
          />
          <YAxis
            stroke="hsl(var(--fg-subtle))"
            fontSize={12}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => m.compact(v)}
            width={64}
          />
          <Tooltip
            contentStyle={{
              background: "hsl(var(--panel))",
              border: "1px solid hsl(var(--border))",
              borderRadius: 12,
              fontSize: 13,
              padding: "10px 12px",
            }}
            cursor={{ stroke: "hsl(var(--border))", strokeDasharray: "3 3" }}
            labelFormatter={(v: number) => (v === 0 ? "Today" : `Year +${v}`)}
            formatter={(value: number, name: string) => {
              const s = scenarios.find((x) => x.id === name);
              return [m.compact(value), s?.label ?? name];
            }}
          />
          {scenarios.map((s) => (
            <Line
              key={s.id}
              type="monotone"
              dataKey={s.id}
              stroke={COLORS[s.id]}
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, strokeWidth: 0 }}
              animationDuration={900}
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
    </div>
  );
}
