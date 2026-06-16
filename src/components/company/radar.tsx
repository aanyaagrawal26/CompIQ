"use client";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from "recharts";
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
            dataKey="value"
            stroke="hsl(158 64% 52%)"
            fill="hsl(158 64% 52%)"
            fillOpacity={0.25}
            strokeWidth={2}
          />
          <Tooltip
            contentStyle={{
              background: "hsl(var(--panel))",
              border: "1px solid hsl(var(--border))",
              borderRadius: 10,
              fontSize: 12,
            }}
            formatter={(v: number) => [`${v}/100`, "Score"]}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
