"use client";

/**
 * Premium AI feature components. Self-contained, rule-based UI surfaces built on
 * top of @/lib/ai-coach. Each is designed as a polished product feature card —
 * gradient framing, AI badge, staggered reveals — and takes plain props so they
 * can be dropped onto any page.
 */

import { motion, useReducedMotion } from "framer-motion";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { Sparkles, TrendingUp, ArrowUpRight, Target, Lightbulb, ShieldCheck, Flame, Info } from "lucide-react";
import type { ReactNode } from "react";
import type { CoachTip, ReadinessResult, GrowthResult } from "@/lib/ai-coach";
import { CHART_COLORS, chartGradient } from "@/components/ui/chart";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ── AI badge ───────────────────────────────────────────────────────────── */
export function AIBadge({ label = "AI" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/[0.08] px-2.5 py-1 text-2xs font-semibold uppercase tracking-wider text-accent">
      <Sparkles className="w-3 h-3 glow-pulse rounded-full" />
      {label}
    </span>
  );
}

/* ── AI card shell ──────────────────────────────────────────────────────── */
export function AICard({
  title,
  subtitle,
  icon: Icon = Sparkles,
  children,
  className,
  badge = "AI",
}: {
  title: string;
  subtitle?: string;
  icon?: React.ComponentType<{ className?: string }>;
  children: ReactNode;
  className?: string;
  badge?: string;
}) {
  return (
    <div
      className={`gradient-border lift rounded-2xl border border-accent/20 bg-panel/70 backdrop-blur-sm noise elev-2 ${className ?? ""}`}
    >
      <div className="relative z-10 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-accent" />
            </div>
            <div className="min-w-0">
              <div className="t-h3 truncate">{title}</div>
              {subtitle && <div className="text-xs text-fg-subtle mt-0.5 truncate">{subtitle}</div>}
            </div>
          </div>
          <AIBadge label={badge} />
        </div>
        {children}
      </div>
    </div>
  );
}

/* ── InsightStream — staggered reveal of narrative bullets ──────────────── */
export function InsightStream({ insights }: { insights: string[] }) {
  const reduce = useReducedMotion();
  return (
    <div className="flex flex-col gap-3">
      {insights.map((text, i) => (
        <motion.div
          key={i}
          initial={reduce ? false : { opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1, duration: 0.5, ease: EASE }}
          className="flex items-start gap-2.5 text-sm text-fg-muted leading-relaxed"
        >
          <TrendingUp className="w-4 h-4 text-accent flex-none mt-0.5" />
          <span>{text}</span>
        </motion.div>
      ))}
    </div>
  );
}

/* ── Negotiation coach ──────────────────────────────────────────────────── */
const TONE: Record<CoachTip["tone"], { icon: React.ComponentType<{ className?: string }>; cls: string }> = {
  push: { icon: Flame, cls: "text-accent border-accent/30 bg-accent/[0.06]" },
  leverage: { icon: Lightbulb, cls: "text-secondary border-secondary/30 bg-secondary/[0.06]" },
  hold: { icon: ShieldCheck, cls: "text-warn border-warn/30 bg-warn/[0.06]" },
  info: { icon: Info, cls: "text-fg-muted border-border bg-elevated/40" },
};

export function NegotiationCoach({ tips }: { tips: CoachTip[] }) {
  const reduce = useReducedMotion();
  return (
    <div className="flex flex-col gap-2.5">
      {tips.map((tip, i) => {
        const t = TONE[tip.tone];
        const Icon = t.icon;
        return (
          <motion.div
            key={i}
            initial={reduce ? false : { opacity: 0, x: -8 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, ease: EASE }}
            className={`rounded-xl border p-3.5 flex items-start gap-3 ${t.cls}`}
          >
            <div className="w-7 h-7 rounded-lg border border-current/30 flex items-center justify-center shrink-0">
              <Icon className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-fg">{tip.tactic}</div>
              <div className="text-xs text-fg-muted mt-1 leading-relaxed">{tip.detail}</div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

/* ── Promotion readiness gauge ──────────────────────────────────────────── */
export function ReadinessGauge({ result }: { result: ReadinessResult }) {
  const { readiness, label, signals } = result;
  return (
    <div>
      <div className="flex items-end justify-between gap-4 mb-2">
        <div>
          <div className="t-metric text-4xl text-accent">{readiness}<span className="text-fg-subtle text-2xl">%</span></div>
          <div className="text-sm text-fg-muted mt-1">{label}</div>
        </div>
        <Target className="w-8 h-8 text-accent/40" />
      </div>
      <div className="h-2 rounded-full bg-elevated overflow-hidden mb-4">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-secondary to-accent"
          initial={{ width: 0 }}
          whileInView={{ width: `${readiness}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: EASE }}
        />
      </div>
      <div className="flex flex-col gap-2">
        {signals.map((s, i) => (
          <div key={i} className="flex items-start gap-2 text-xs">
            <span className={`mt-0.5 w-1.5 h-1.5 rounded-full shrink-0 ${s.positive ? "bg-accent" : "bg-warn"}`} />
            <span className={s.positive ? "text-fg-muted" : "text-warn/90"}>{s.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Career growth predictor ────────────────────────────────────────────── */
export function GrowthPredictor({ result, format }: { result: GrowthResult; format: (n: number) => string }) {
  const final = result.years[result.years.length - 1].total;
  return (
    <div>
      <div className="flex items-end justify-between gap-3 mb-3">
        <div>
          <div className="t-eyebrow">Projected in 5 years</div>
          <div className="t-metric text-3xl text-accent mt-1">{format(final)}</div>
        </div>
        <div className="inline-flex items-center gap-1 text-sm text-accent">
          <ArrowUpRight className="w-4 h-4" /> {result.cagr.toFixed(0)}% / yr
        </div>
      </div>
      <div className="h-20 -mx-2">
        <ResponsiveContainer>
          <AreaChart data={result.years} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
            <defs>{chartGradient("growth", CHART_COLORS.accent, 0.4)}</defs>
            <Area
              type="monotone" dataKey="total" stroke={CHART_COLORS.accent}
              strokeWidth={2} fill="url(#growth)" animationDuration={900}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-fg-muted leading-relaxed mt-2">{result.headline}</p>
    </div>
  );
}
