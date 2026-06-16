"use client";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";
import { Badge } from "@/components/ui/badge";
import { Ladder } from "@/components/company/ladder";
import { BreakdownChart } from "@/components/company/breakdown-chart";
import { TrendChart } from "@/components/company/trend-chart";
import { LocationHeatmap } from "@/components/company/location-heatmap";
import { CompensationRadar } from "@/components/company/radar";
import { useMoney } from "@/lib/use-money";
import { Sparkles } from "lucide-react";

interface Props {
  data: {
    overall: { n: number; p25: number; p50: number; p75: number; p90: number };
    ladder: Array<{ levelId: string; name: string; rank: number; yoeMin: number | null; yoeMax: number | null; n: number; p25: number; p50: number; p75: number; p90: number }>;
    topLocations: Array<{ slug: string; city: string; country: string; countryCode: string; p50: number; n: number }>;
    roles: Array<{ slug: string; name: string; n: number; p50: number }>;
    mix: Array<{ name: string; value: number }>;
    trend: Array<{ year: number; p50: number }>;
    radar: { pay: number; equity: number; velocity: number; upside: number; predictable: number };
    narrative: string[];
  };
}

export function CompanyDetailClient({ data }: Props) {
  const m = useMoney();

  return (
    <div className="px-8 pb-12 grid grid-cols-12 gap-5">
      {/* Top stat row */}
      <Card className="col-span-12 px-7 py-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <Stat label="Submissions" value={data.overall.n.toLocaleString()} />
          <Stat label="P25" value={m.compact(data.overall.p25)} hint="Bottom quartile" />
          <Stat label="Median" value={m.compact(data.overall.p50)} tone="accent" hint="P50 total comp" />
          <Stat label="P75" value={m.compact(data.overall.p75)} hint="Top quartile" />
          <Stat label="P90" value={m.compact(data.overall.p90)} hint="Top decile" />
        </div>
      </Card>

      {/* AI narrative */}
      <Card className="col-span-12 border-accent/20 bg-accent/[0.03]">
        <CardBody className="px-6 py-5 flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-accent" />
          </div>
          <div className="flex-1">
            <div className="t-eyebrow text-accent">AI analyst · structural read</div>
            <ul className="flex flex-col gap-2 mt-3">
              {data.narrative.map((line, i) => (
                <li key={i} className="text-sm text-fg-muted leading-relaxed flex gap-2.5">
                  <span className="text-accent flex-none mt-1.5">▸</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardBody>
      </Card>

      {/* Compensation ladder */}
      <Card className="col-span-12 lg:col-span-8">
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
