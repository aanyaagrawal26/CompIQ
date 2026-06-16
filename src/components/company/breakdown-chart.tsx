"use client";
import { useMoney } from "@/lib/use-money";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const COLORS = ["hsl(158 64% 52%)", "hsl(245 80% 72%)", "hsl(38 92% 56%)", "hsl(0 72% 60%)"];

export function BreakdownChart({ data }: { data: { name: string; value: number }[] }) {
  const m = useMoney();
  const total = data.reduce((a, b) => a + b.value, 0);
  return (
    <div className="flex items-center gap-6">
      <div className="w-44 h-44 relative shrink-0">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius={54} outerRadius={78} stroke="hsl(var(--canvas))" strokeWidth={2}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip
              cursor={{ fill: "transparent" }}
              contentStyle={{ background: "hsl(var(--panel))", border: "1px solid hsl(var(--border))", borderRadius: 10, fontSize: 13 }}
              formatter={(v: number) => m.compact(v)}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="t-eyebrow">Avg total</span>
          <span className="text-lg num font-medium mt-1">{m.compact(total)}</span>
        </div>
      </div>
      <div className="flex-1 flex flex-col gap-2.5">
        {data.map((d, i) => (
          <div key={d.name} className="flex items-center gap-2.5 text-sm">
            <span className="w-3 h-3 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />
            <span className="text-fg-muted flex-1">{d.name}</span>
            <span className="num text-fg font-medium">{m.compact(d.value)}</span>
            <span className="num text-fg-subtle w-10 text-right text-xs">{((d.value / total) * 100).toFixed(0)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
