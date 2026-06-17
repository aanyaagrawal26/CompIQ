"use client";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CompanyMark } from "@/components/ui/logo";
import { useMoney } from "@/lib/use-money";
import { fmtPct } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { AICard, InsightStream } from "@/components/ai/ai-kit";
import { ComparisonRadar } from "./comparison-radar";
import { compareInsights } from "@/lib/insights";
import { purchasingPowerInsight } from "@/lib/effective-comp";
import { useMemo } from "react";

export interface Side {
  company: string;
  logoColor: string | null;
  level: string;
  rank: number;
  location: string;
  locationSlug?: string;
  costIndex: number;
  base: number;
  bonus: number;
  equity: number;
  signOn: number;
  total: number;
  effective: number;
  p25: number;
  p75: number;
  p90: number;
}

interface Props {
  a: Side;
  b: Side;
  /** Server-provided fallback; the view re-derives localized insights from a/b. */
  insights?: string[];
}

const COLOR_A = "hsl(158 64% 52%)";
const COLOR_B = "hsl(245 80% 72%)";

function GapRow({ a, b, label, fmt }: { a: number; b: number; label: string; fmt: (n: number) => string }) {
  const max = Math.max(a, b, 1);
  const aPct = (a / max) * 100;
  const bPct = (b / max) * 100;
  const winner = a === b ? null : a > b ? "A" : "B";
  const gap = a === b ? 0 : ((Math.max(a, b) - Math.min(a, b)) / Math.min(a, b)) * 100;
  return (
    <div className="grid grid-cols-[1fr_96px_1fr] sm:grid-cols-[1fr_200px_1fr] items-center gap-3 sm:gap-5 py-4 border-b border-border last:border-0">
      <div className="text-right">
        <div className="num text-lg font-medium">{fmt(a)}</div>
        <div className="h-2.5 rounded-full bg-elevated mt-1.5 overflow-hidden">
          <motion.div
            className="h-full rounded-full ml-auto"
            style={{ background: COLOR_A }}
            initial={{ width: 0 }}
            animate={{ width: `${aPct}%` }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      <div className="text-center">
        <div className="t-eyebrow">{label}</div>
        {winner && (
          <div className="mt-1.5 text-sm font-semibold" style={{ color: winner === "A" ? COLOR_A : COLOR_B }}>
            +{gap.toFixed(0)}% {winner === "A" ? "← A" : "→ B"}
          </div>
        )}
      </div>

      <div>
        <div className="num text-lg font-medium">{fmt(b)}</div>
        <div className="h-2.5 rounded-full bg-elevated mt-1.5 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: COLOR_B }}
            initial={{ width: 0 }}
            animate={{ width: `${bPct}%` }}
            transition={{ duration: 0.7, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>
    </div>
  );
}

export function ComparisonView({ a, b }: Props) {
  const m = useMoney();
  const winner = a.total > b.total ? "A" : a.total < b.total ? "B" : null;
  const gapPct = winner ? Math.abs((b.total - a.total) / a.total) * 100 : 0;

  // Re-derive insight text on the client so it's formatted in the user's currency.
  const insights = useMemo(() => {
    const out = compareInsights(
      {
        a: { company: a.company, level: a.level, location: a.location, base: a.base, bonus: a.bonus, equity: a.equity, total: a.total },
        b: { company: b.company, level: b.level, location: b.location, base: b.base, bonus: b.bonus, equity: b.equity, total: b.total },
      },
      m.currency,
    );
    if (a.locationSlug !== b.locationSlug) out.push(purchasingPowerInsight(a, b));
    return out;
  }, [a, b, m.currency]);

  return (
    <div className="grid grid-cols-12 gap-5">
      {/* Header summary */}
      <Card className="col-span-12 px-7 py-6">
        <div className="grid grid-cols-2 md:grid-cols-[1fr_auto_1fr] items-center gap-8">
          <div className="flex items-center gap-3">
            <CompanyMark name={a.company} color={a.logoColor} size={40} />
            <div>
              <div className="t-h3">{a.company}</div>
              <div className="text-sm text-fg-subtle mt-0.5">{a.level} · {a.location}</div>
            </div>
            <Badge tone="default" className={cn(winner === "A" && "bg-accent/15 text-accent border-accent/40")}>
              {winner === "A" && <Trophy className="w-3 h-3" />} Offer A
            </Badge>
          </div>

          <div className="text-center">
            <div className="t-eyebrow">Total gap</div>
            <div className="t-metric text-3xl mt-2">
              {winner ? fmtPct(gapPct, 1) : "Equal"}
            </div>
            {winner && (
              <div className="text-sm mt-1.5 flex items-center gap-1 justify-center font-medium" style={{ color: winner === "A" ? COLOR_A : COLOR_B }}>
                {winner === "A" ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                Offer {winner} leads
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 justify-end">
            <Badge tone="default" className={cn(winner === "B" && "bg-secondary/15 text-secondary border-secondary/40")}>
              {winner === "B" && <Trophy className="w-3 h-3" />} Offer B
            </Badge>
            <div className="text-right">
              <div className="t-h3">{b.company}</div>
              <div className="text-sm text-fg-subtle mt-0.5">{b.level} · {b.location}</div>
            </div>
            <CompanyMark name={b.company} color={b.logoColor} size={40} />
          </div>
        </div>
      </Card>

      {/* Effective compensation — cost-of-living adjusted real value */}
      {(() => {
        const realWinner = a.effective > b.effective ? "A" : a.effective < b.effective ? "B" : null;
        const realGap = realWinner ? Math.abs((b.effective - a.effective) / a.effective) * 100 : 0;
        const flip = realWinner && winner && realWinner !== winner;
        return (
          <Card className="col-span-12 px-6 py-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <CardTitle>Effective compensation</CardTitle>
                <p className="text-sm text-fg-muted mt-1">
                  Cost-of-living adjusted — what each package is really worth in local purchasing power.
                </p>
              </div>
              {flip && <Badge tone="warn">Ranking flips vs nominal</Badge>}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-[1fr_auto_1fr] items-center gap-4 md:gap-8">
              {[{ side: a, color: COLOR_A, key: "A" as const }, { side: b, color: COLOR_B, key: "B" as const }].map(({ side, color, key }, idx) => (
                <div key={key} className={cn("flex flex-col gap-1", idx === 1 && "md:text-right md:items-end md:order-3")}>
                  <div className="t-eyebrow">{side.company} · {side.location}</div>
                  <div className="t-metric text-2xl sm:text-3xl" style={{ color: realWinner === key ? color : undefined }}>
                    {m.compact(side.effective)}
                  </div>
                  <div className="text-xs text-fg-subtle">
                    {m.compact(side.total)} nominal · COL index {side.costIndex.toFixed(2)}×
                  </div>
                </div>
              ))}
              <div className="col-span-2 md:col-span-1 md:order-2 text-center">
                <div className="t-eyebrow">Real gap</div>
                <div className="t-metric text-2xl mt-1.5" style={{ color: realWinner ? (realWinner === "A" ? COLOR_A : COLOR_B) : undefined }}>
                  {realWinner ? `${fmtPct(realGap, 0)}` : "Equal"}
                </div>
                {realWinner && <div className="text-xs text-fg-subtle mt-1">Offer {realWinner} buys more</div>}
              </div>
            </div>
          </Card>
        );
      })()}

      {/* Side-by-side comp breakdown */}
      <Card className="col-span-12 lg:col-span-8">
        <CardHeader><CardTitle>Component breakdown</CardTitle></CardHeader>
        <CardBody className="px-6 pt-1">
          <GapRow a={a.base} b={b.base} label="Base" fmt={m.compact} />
          <GapRow a={a.bonus} b={b.bonus} label="Bonus" fmt={m.compact} />
          <GapRow a={a.equity} b={b.equity} label="Equity / yr" fmt={m.compact} />
          <GapRow a={a.signOn} b={b.signOn} label="Sign-on" fmt={m.compact} />
          <GapRow a={a.total} b={b.total} label="Total comp" fmt={m.compact} />
        </CardBody>
      </Card>

      {/* AI insights */}
      <AICard title="AI summary" subtitle="Structural diff of the two packages" className="col-span-12 lg:col-span-4">
        <InsightStream insights={insights} />
      </AICard>

      {/* Radar comparison */}
      <Card className="col-span-12 lg:col-span-6">
        <CardHeader>
          <div>
            <CardTitle>Package shape</CardTitle>
          </div>
        </CardHeader>
        <CardBody className="px-4">
          <ComparisonRadar a={a} b={b} labelA={`A · ${a.company}`} labelB={`B · ${b.company}`} />
        </CardBody>
      </Card>

      {/* Market percentile */}
      <Card className="col-span-12 lg:col-span-6">
        <CardHeader><CardTitle>Market context — percentile band</CardTitle></CardHeader>
        <CardBody className="px-6">
          <div className="grid grid-cols-1 gap-8">
            {[{ side: a, color: COLOR_A, label: "Offer A" }, { side: b, color: COLOR_B, label: "Offer B" }].map(({ side, color, label }) => (
              <div key={label}>
                <div className="t-eyebrow mb-2.5">{label} · {side.company} {side.level}</div>
                <div className="relative h-3.5 rounded-full bg-elevated overflow-hidden">
                  <div className="absolute inset-y-0" style={{ background: `${color}33`, left: 0, right: 0 }} />
                  <div className="absolute top-0 bottom-0 w-px bg-fg-subtle/50" style={{ left: "25%" }} />
                  <div className="absolute top-0 bottom-0 w-px bg-fg-subtle/50" style={{ left: "50%" }} />
                  <div className="absolute top-0 bottom-0 w-px bg-fg-subtle/50" style={{ left: "75%" }} />
                </div>
                <div className="flex justify-between text-xs num text-fg-subtle mt-2">
                  <span>{m.compact(side.p25)}</span>
                  <span className="text-fg font-medium">{m.compact(side.total)}</span>
                  <span>{m.compact(side.p75)}</span>
                  <span>{m.compact(side.p90)}</span>
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
