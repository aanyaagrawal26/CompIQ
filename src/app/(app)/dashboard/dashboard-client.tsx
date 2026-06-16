"use client";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";
import { Badge } from "@/components/ui/badge";
import { CompanyMark } from "@/components/ui/logo";
import { useMoney } from "@/lib/use-money";
import { Sparkles, TrendingUp } from "lucide-react";
import Link from "next/link";

interface RankedCompany {
  slug: string; name: string; logoColor: string | null;
  p50: number; p90: number; n: number;
}

export function DashboardClient({
  data,
}: {
  data: {
    salaryCount: number;
    companyCount: number;
    overall: { n: number; p25: number; p50: number; p75: number; p90: number };
    ranked: RankedCompany[];
  };
}) {
  const m = useMoney();

  return (
    <>
      {/* Hero stat row */}
      <Card className="col-span-12 px-7 py-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <Stat label="Verified entries" value={data.salaryCount.toLocaleString()} hint="Refreshed daily" />
          <Stat label="Companies" value={data.companyCount.toLocaleString()} hint="With aliases normalized" />
          <Stat label="Median TC" value={m.compact(data.overall.p50)} tone="accent" hint="All roles + levels" />
          <Stat label="Top decile" value={m.compact(data.overall.p90)} hint="P90 total comp" />
          <Stat
            label="Spread"
            value={`${(data.overall.p90 / Math.max(1, data.overall.p25)).toFixed(1)}×`}
            hint="P90 ÷ P25"
          />
        </div>
      </Card>

      {/* Top-paying companies */}
      <Card className="col-span-12 lg:col-span-7">
        <CardHeader>
          <div>
            <CardTitle>Top-paying companies</CardTitle>
            <CardDescription>Ranked by median total compensation across all tracked levels and locations.</CardDescription>
          </div>
          <Badge tone="outline">{data.ranked.length} tracked</Badge>
        </CardHeader>
        <CardBody>
          <div className="flex flex-col gap-1.5">
            {data.ranked.map((c, i) => {
              const max = Math.max(...data.ranked.map((x) => x.p50));
              return (
                <Link
                  key={c.slug}
                  href={`/companies/${c.slug}`}
                  className="group grid grid-cols-[32px_180px_1fr_100px_100px] items-center gap-4 px-3 py-2.5 rounded-lg hover:bg-elevated/50 transition-colors"
                >
                  <span className="text-sm num text-fg-subtle">#{i + 1}</span>
                  <div className="flex items-center gap-2.5">
                    <CompanyMark name={c.name} color={c.logoColor} size={26} />
                    <span className="text-sm text-fg group-hover:text-accent transition-colors font-medium">{c.name}</span>
                  </div>
                  <div className="h-2 rounded-full bg-elevated overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-secondary/60 to-accent transition-all"
                      style={{ width: `${(c.p50 / max) * 100}%` }}
                    />
                  </div>
                  <span className="text-right num text-sm font-medium text-fg">{m.compact(c.p50)}</span>
                  <span className="text-right num text-sm text-fg-subtle">{m.compact(c.p90)}</span>
                </Link>
              );
            })}
            <div className="grid grid-cols-[32px_180px_1fr_100px_100px] items-center gap-4 px-3 pt-2 t-eyebrow text-fg-subtle">
              <span></span><span></span><span></span><span className="text-right">P50</span><span className="text-right">P90</span>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* AI insight panel */}
      <Card className="col-span-12 lg:col-span-5 border-accent/20 bg-accent/[0.03]">
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" /> AI analyst
            </CardTitle>
            <CardDescription>Auto-generated from the latest dataset snapshot.</CardDescription>
          </div>
        </CardHeader>
        <CardBody className="flex flex-col gap-3.5">
          <InsightRow
            text={`Median TC across all tracked roles is ${m.compact(data.overall.p50)}. Top decile clears ${m.compact(data.overall.p90)}.`}
          />
          <InsightRow
            text={`${data.ranked[0]?.name} leads the pack on median TC. ${data.ranked[1]?.name} trails by ${((((data.ranked[0]?.p50 ?? 0) - (data.ranked[1]?.p50 ?? 0)) / Math.max(1, data.ranked[1]?.p50)) * 100).toFixed(0)}%.`}
          />
          <InsightRow
            text={`Spread (P90/P25) is ${(data.overall.p90 / Math.max(1, data.overall.p25)).toFixed(1)}× — top performers earn that many times the bottom quartile.`}
          />
        </CardBody>
      </Card>
    </>
  );
}

function InsightRow({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2.5 text-sm text-fg-muted leading-relaxed">
      <TrendingUp className="w-4 h-4 text-accent flex-none mt-0.5" />
      <span>{text}</span>
    </div>
  );
}
