"use client";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { ChartTooltip } from "@/components/ui/chart";
import type { Side } from "./comparison-view";

const COLOR_A = "hsl(158 64% 52%)";
const COLOR_B = "hsl(245 80% 72%)";
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** Derives a 5-axis package "shape" profile from a Side, all on a 0-100 scale. */
function profile(s: Side) {
  const t = Math.max(1, s.total);
  const band = Math.max(1, s.p90 - s.p25);
  return {
    "Market position": clamp(((s.total - s.p25) / band) * 100),
    "Base weight": clamp((s.base / t) * 100),
    "Bonus weight": clamp((s.bonus / t) * 100 * 3),
    "Equity weight": clamp((s.equity / t) * 100),
    "Sign-on": clamp((s.signOn / t) * 100 * 2),
  };
}

/** Overlaid dual radar that contrasts the structural shape of two offers. */
export function ComparisonRadar({ a, b, labelA, labelB }: { a: Side; b: Side; labelA: string; labelB: string }) {
  const pa = profile(a);
  const pb = profile(b);
  const data = (Object.keys(pa) as (keyof typeof pa)[]).map((axis) => ({
    axis,
    [labelA]: pa[axis],
    [labelB]: pb[axis],
  }));

  return (
    <div className="h-72">
      <ResponsiveContainer>
        <RadarChart data={data} outerRadius="72%">
          <PolarGrid stroke="hsl(var(--border))" strokeOpacity={0.6} />
          <PolarAngleAxis dataKey="axis" tick={{ fill: "hsl(var(--fg-muted))", fontSize: 11 }} />
          <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar name={labelA} dataKey={labelA} stroke={COLOR_A} fill={COLOR_A} fillOpacity={0.18} strokeWidth={2} animationDuration={800} />
          <Radar name={labelB} dataKey={labelB} stroke={COLOR_B} fill={COLOR_B} fillOpacity={0.18} strokeWidth={2} animationDuration={800} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Tooltip content={<ChartTooltip format={(v) => `${v}/100`} />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
