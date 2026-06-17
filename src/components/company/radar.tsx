"use client";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from "recharts";
import { CHART_COLORS, ChartTooltip } from "@/components/ui/chart";
import type { RadarAxes } from "@/lib/radar";

const AXIS_LABELS: Record<keyof RadarAxes, string> = {
  pay: "Pay",
  equity: "Equity-heavy",
  velocity: "Velocity",
  upside: "Upside",
  predictable: "Predictable",
};

export function CompensationRadar({ axes }: { axes: RadarAxes }) {
  const data = (Object.keys(axes) as (keyof RadarAxes)[]).map((k) => ({
    axis: AXIS_LABELS[k],
    value: axes[k],
  }));

  return (
    <div className="h-72">
      <ResponsiveContainer>
        <RadarChart data={data} outerRadius="78%">
          <defs>
            <radialGradient id="radar-fill" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor={CHART_COLORS.accent} stopOpacity={0.45} />
              <stop offset="100%" stopColor={CHART_COLORS.secondary} stopOpacity={0.12} />
            </radialGradient>
          </defs>
          <PolarGrid stroke="hsl(var(--border))" strokeOpacity={0.6} />
          <PolarAngleAxis
            dataKey="axis"
            tick={{ fill: "hsl(var(--fg-muted))", fontSize: 12 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={false}
            axisLine={false}
          />
          <Radar
            name="Score"
            dataKey="value"
            stroke={CHART_COLORS.accent}
            fill="url(#radar-fill)"
            fillOpacity={1}
            strokeWidth={2}
            dot={{ r: 3, fill: CHART_COLORS.accent, strokeWidth: 0 }}
            animationDuration={900}
          />
          <Tooltip content={<ChartTooltip format={(v) => `${v}/100`} />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
