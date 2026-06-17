"use client";
import { useMoney } from "@/lib/use-money";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { axisProps, gridProps, CHART_COLORS, ChartTooltip, chartGradient, ChartFrame } from "@/components/ui/chart";

export function TrendChart({ data }: { data: { year: number; p50: number }[] }) {
  const m = useMoney();
  return (
    <ChartFrame height="h-56" className="-mx-2">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>{chartGradient("trend", CHART_COLORS.accent, 0.45)}</defs>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="year" {...axisProps} />
          <YAxis {...axisProps} tickFormatter={(v: number) => m.compact(v)} width={60} />
          <Tooltip
            cursor={{ stroke: "hsl(var(--accent))", strokeOpacity: 0.3, strokeWidth: 1 }}
            content={<ChartTooltip format={(v) => m.compact(Number(v))} labelFormat={(l) => `Year ${l}`} />}
          />
          <Area
            type="monotone" dataKey="p50" name="Median TC"
            stroke={CHART_COLORS.accent} strokeWidth={2.5} fill="url(#trend)"
            dot={{ r: 0 }} activeDot={{ r: 4, strokeWidth: 2, stroke: "hsl(var(--canvas))" }}
            animationDuration={900} animationEasing="ease-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
