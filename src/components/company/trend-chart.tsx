"use client";
import { useMoney } from "@/lib/use-money";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function TrendChart({ data }: { data: { year: number; p50: number }[] }) {
  const m = useMoney();
  return (
    <div className="h-56 -mx-2">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="trend" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(158 64% 52%)" stopOpacity={0.5} />
              <stop offset="100%" stopColor="hsl(158 64% 52%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="year" stroke="hsl(var(--fg-subtle))" fontSize={12} axisLine={false} tickLine={false} />
          <YAxis
            stroke="hsl(var(--fg-subtle))" fontSize={12} axisLine={false} tickLine={false}
            tickFormatter={(v: number) => m.compact(v)} width={60}
          />
          <Tooltip
            contentStyle={{ background: "hsl(var(--panel))", border: "1px solid hsl(var(--border))", borderRadius: 10, fontSize: 13 }}
            formatter={(v: number) => [m.compact(v), "Median TC"]}
          />
          <Area type="monotone" dataKey="p50" stroke="hsl(158 64% 52%)" strokeWidth={2.5} fill="url(#trend)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
