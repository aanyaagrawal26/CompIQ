"use client";
import { motion } from "framer-motion";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";
import { Badge } from "@/components/ui/badge";
import { Ladder } from "@/components/company/ladder";
import { BreakdownChart } from "@/components/company/breakdown-chart";
import { TrendChart } from "@/components/company/trend-chart";
import { LocationHeatmap } from "@/components/company/location-heatmap";
import { CompensationRadar } from "@/components/company/radar";
import { AICard, InsightStream, GrowthPredictor } from "@/components/ai/ai-kit";
import { careerGrowth } from "@/lib/ai-coach";
import { companyNarrative, type CompanyInsightInput } from "@/lib/insights";
import { useMoney } from "@/lib/use-money";
import { TrendingUp } from "lucide-react";

interface Props {
  data: {
    overall: { n: number; p25: number; p50: number; p75: number; p90: number };
    ladder: Array<{ levelId: string; name: string; rank: number; yoeMin: number | null; yoeMax: number | null; n: number; p25: number; p50: number; p75: number; p90: number }>;
    topLocations: Array<{ slug: string; city: string; country: string; countryCode: string; p50: number; n: number }>;
    roles: Array<{ slug: string; name: string; n: number; p50: number }>;
    mix: Array<{ name: string; value: number }>;
    trend: Array<{ year: number; p50: number }>;
    radar: { pay: number; equity: number; velocity: number; upside: number; predictable: number };
    narrativeInput: CompanyInsightInput;
    intel: {
      competitiveness: { score: number; label: string; detail: string; rank: number; total: number };
      hiringVelocity: { score: number; label: string; detail: string; deltaPct: number };
      growth: { score: number; label: string; detail: string };
      positioning: { score: number; label: string; detail: string; vsMarketPct: number };
      overall: number;
    };
  };
}

const scoreColor = (s: number) =>
  s >= 75 ? "hsl(158 64% 52%)" : s >= 50 ? "hsl(245 80% 72%)" : s >= 30 ? "hsl(38 92% 56%)" : "hsl(0 72% 60%)";

function IntelTile({ label, score, sub, detail }: { label: string; score: number; sub: string; detail: string }) {
  const color = scoreColor(score);
  return (
    <div className="rounded-xl border border-border bg-elevated/40 p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="t-eyebrow">{label}</span>
        <span className="num text-lg font-semibold" style={{ color }}>{score}</span>
      </div>
      <div className="h-1.5 rounded-full bg-elevated overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          whileInView={{ width: `${score}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
      <div className="text-sm font-medium text-fg">{sub}</div>
      <div className="text-xs text-fg-subtle leading-snug">{detail}</div>
    </div>
  );
}

export function CompanyDetailClient({ data }: Props) {
  const m = useMoney();

  return (
    <div className="px-4 sm:px-8 pb-12 grid grid-cols-12 gap-5">
      {/* Top stat row */}
      <Card className="col-span-12 px-5 sm:px-7 py-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 sm:gap-8">
          <Stat label="Submissions" value={data.overall.n.toLocaleString()} />
          <Stat label="P25" value={m.compact(data.overall.p25)} hint="Bottom quartile" />
          <Stat label="Median" value={m.compact(data.overall.p50)} tone="accent" hint="P50 total comp" />
          <Stat label="P75" value={m.compact(data.overall.p75)} hint="Top quartile" />
          <Stat label="P90" value={m.compact(data.overall.p90)} hint="Top decile" />
        </div>
      </Card>

      {/* Market intelligence */}
      <Card className="col-span-12">
        <CardHeader>
          <div>
            <CardTitle>Market intelligence</CardTitle>
            <CardDescription>Composite scores benchmarking this company against the tracked market.</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <span className="t-eyebrow">Overall</span>
            <span className="num text-2xl font-semibold" style={{ color: scoreColor(data.intel.overall) }}>{data.intel.overall}</span>
          </div>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            <IntelTile label="Competitiveness" score={data.intel.competitiveness.score} sub={data.intel.competitiveness.label} detail={data.intel.competitiveness.detail} />
            <IntelTile label="Hiring velocity" score={data.intel.hiringVelocity.score} sub={data.intel.hiringVelocity.label} detail={data.intel.hiringVelocity.detail} />
            <IntelTile label="Comp growth" score={data.intel.growth.score} sub={data.intel.growth.label} detail={data.intel.growth.detail} />
            <IntelTile label="Market positioning" score={data.intel.positioning.score} sub={data.intel.positioning.label} detail={data.intel.positioning.detail} />
          </div>
        </CardBody>
      </Card>

      {/* AI narrative */}
      <AICard title="AI analyst" subtitle="Structural read of this company's pay" className="col-span-12 lg:col-span-8">
        <InsightStream insights={companyNarrative(data.narrativeInput, m.currency)} />
      </AICard>

      {/* Salary growth forecast */}
      <AICard title="Growth forecast" subtitle="Projected median trajectory" icon={TrendingUp} className="col-span-12 lg:col-span-4">
        <GrowthPredictor result={careerGrowth(data.overall.p50, 60, m.currency)} format={(n) => m.compact(n)} />
      </AICard>

      {/* Compensation ladder */}
      <Card className="col-span-12 lg:col-span-8 lift">
        <CardHeader>
          <div>
            <CardTitle>Compensation ladder</CardTitle>
            <CardDescription>Total compensation distribution by level. Bar = P25-P90 band, tick = median.</CardDescription>
          </div>
          <Badge tone="outline">{data.ladder.length} levels</Badge>
        </CardHeader>
        <CardBody>
          <Ladder levels={data.ladder} />
        </CardBody>
      </Card>

      {/* Radar profile */}
      <Card className="col-span-12 lg:col-span-4">
        <CardHeader>
          <div>
            <CardTitle>Compensation radar</CardTitle>
            <CardDescription>5-axis structural profile vs the cross-company baseline.</CardDescription>
          </div>
        </CardHeader>
        <CardBody>
          <CompensationRadar axes={data.radar} />
        </CardBody>
      </Card>

      {/* Comp mix */}
      <Card className="col-span-12 lg:col-span-5">
        <CardHeader>
          <div>
            <CardTitle>Compensation mix</CardTitle>
            <CardDescription>Average package composition.</CardDescription>
          </div>
        </CardHeader>
        <CardBody>
          <BreakdownChart data={data.mix} />
        </CardBody>
      </Card>

      {/* Top locations */}
      <Card className="col-span-12 lg:col-span-7">
        <CardHeader>
          <div>
            <CardTitle>Top-paying locations</CardTitle>
            <CardDescription>Median total compensation by location.</CardDescription>
          </div>
        </CardHeader>
        <CardBody>
          <LocationHeatmap rows={data.topLocations} />
        </CardBody>
      </Card>

      {/* Trend */}
      <Card className="col-span-12 lg:col-span-7">
        <CardHeader>
          <div>
            <CardTitle>Trend</CardTitle>
            <CardDescription>Median TC by submission year.</CardDescription>
          </div>
        </CardHeader>
        <CardBody>
          <TrendChart data={data.trend} />
        </CardBody>
      </Card>

      {/* Role distribution */}
      <Card className="col-span-12 lg:col-span-5">
        <CardHeader>
          <div>
            <CardTitle>Role distribution</CardTitle>
            <CardDescription>Median TC by role family.</CardDescription>
          </div>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-2 gap-2.5">
            {data.roles.map((r) => (
              <div key={r.slug} className="rounded-lg border border-border bg-elevated/40 p-3">
                <div className="t-eyebrow truncate">{r.name}</div>
                <div className="text-lg num font-medium mt-1.5">{m.compact(r.p50)}</div>
                <div className="text-xs text-fg-subtle mt-0.5">{r.n} entries</div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
