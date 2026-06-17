"use client";

/**
 * Shared chart toolkit — premium Recharts defaults so every visualization in
 * the app reads consistently: glass tooltips, accent gradients, and motion-in
 * containers. Drop-in: pass `content={<ChartTooltip />}` to a Recharts
 * <Tooltip>, or use <ChartFrame> to wrap a chart in a reveal + fixed height.
 */

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/** Canonical series palette (HSL strings usable directly by Recharts). */
export const CHART_COLORS = {
  accent: "hsl(158 64% 52%)",
  secondary: "hsl(245 80% 72%)",
  warn: "hsl(38 92% 56%)",
  danger: "hsl(0 72% 60%)",
  series: [
    "hsl(158 64% 52%)",
    "hsl(245 80% 72%)",
    "hsl(38 92% 56%)",
    "hsl(199 89% 60%)",
    "hsl(0 72% 60%)",
    "hsl(280 65% 70%)",
  ],
} as const;

/** Shared axis styling props for Recharts XAxis/YAxis. */
export const axisProps = {
  stroke: "hsl(var(--fg-subtle))",
  fontSize: 12,
  axisLine: false,
  tickLine: false,
  tick: { fill: "hsl(var(--fg-subtle))" },
} as const;

/** Cartesian grid styling. */
export const gridProps = {
  stroke: "hsl(var(--border))",
  strokeDasharray: "3 3",
  vertical: false,
  opacity: 0.6,
} as const;

interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
  payload?: Record<string, unknown>;
}

/**
 * Glassmorphic custom tooltip. `format` controls value rendering (e.g. money),
 * `labelFormat` controls the heading. Works for area/bar/line/pie charts.
 */
export function ChartTooltip({
  active,
  payload,
  label,
  format = (v) => String(v),
  labelFormat,
  hideLabel = false,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  format?: (v: number | string) => string;
  labelFormat?: (l: string | number) => string;
  hideLabel?: boolean;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-xl px-3 py-2.5 elev-2 min-w-[8rem]">
      {!hideLabel && label !== undefined && (
        <div className="t-eyebrow mb-1.5">{labelFormat ? labelFormat(label) : label}</div>
      )}
      <div className="flex flex-col gap-1">
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ background: entry.color ?? CHART_COLORS.accent }}
            />
            {entry.name && <span className="text-fg-subtle">{entry.name}</span>}
            <span className="num font-medium text-fg ml-auto pl-3">
              {format(entry.value ?? 0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Reusable <defs> gradient — vertical accent fade for area/bar fills. */
export function chartGradient(id: string, color: string, from = 0.5, to = 0) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={color} stopOpacity={from} />
      <stop offset="100%" stopColor={color} stopOpacity={to} />
    </linearGradient>
  );
}

/** Wraps a chart in a scroll-reveal with a fixed height. */
export function ChartFrame({
  children,
  className,
  height = "h-64",
}: {
  children: ReactNode;
  className?: string;
  height?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`${height} w-full ${className ?? ""}`}
    >
      {children}
    </motion.div>
  );
}
