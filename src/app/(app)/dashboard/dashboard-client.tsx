"use client";
import { motion } from "framer-motion";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CompanyMark } from "@/components/ui/logo";
import { AICard, InsightStream } from "@/components/ai/ai-kit";
import { Stagger, StaggerItem, CountUp } from "@/components/ui/motion";
import { useMoney } from "@/lib/use-money";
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
  const spread = data.overall.p90 / Math.max(1, data.overall.p25);

  const metrics = [
    { label: "Verified entries", value: <CountUp to={data.salaryCount} />, hint: "Refreshed daily", tone: "default" as const },
    { label: "Companies", value: <CountUp to={data.companyCount} />, hint: "Aliases normalized", tone: "default" as const },
    { label: "Median TC", value: <CountUp to={data.overall.p50} format={(n) => m.compact(n)} />, hint: "All roles + levels", tone: "accent" as const },
    { label: "Top decile", value: <CountUp to={data.overall.p90} format={(n) => m.compact(n)} />, hint: "P90 total comp", tone: "default" as const },
    { label: "Spread", value: <CountUp to={spread} format={(n) => `${n.toFixed(1)}×`} />, hint: "P90 ÷ P25", tone: "default" as const },
  ];

  return (
    <>
      {/* Hero metric row */}
      <Stagger className="col-span-12 grid grid-cols-2 md:grid-cols-5 gap-4">
        {metrics.map((s) => (
          <StaggerItem key={s.label}>
            <Card className="lift h-full px-5 py-4 hover:border-accent/30">
              <div className="t-eyebrow">{s.label}</div>
              <div className={`t-metric text-2xl sm:text-3xl mt-1.5 ${s.tone === "accent" ? "text-accent" : "text-fg"}`}>
                {s.value}
              </div>
              <div className="text-xs text-fg-subtle mt-1">{s.hint}</div>
            </Card>
          </StaggerItem>
        ))}
      </Stagger>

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
                  className="group grid grid-cols-[24px_minmax(96px,150px)_minmax(48px,1fr)_64px_64px] sm:grid-cols-[32px_180px_minmax(64px,1fr)_92px_92px] items-center gap-2 sm:gap-4 px-2 sm:px-3 py-2.5 rounded-lg hover:bg-elevated/50 transition-colors"
                >
                  <span className="text-sm num text-fg-subtle">#{i + 1}</span>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CompanyMark name={c.name} color={c.logoColor} size={26} />
                    <span className="text-sm text-fg group-hover:text-accent transition-colors font-medium truncate">{c.name}</span>
                  </div>
                  <div className="h-2 rounded-full bg-elevated overflow-hidden min-w-0">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-secondary/60 to-accent origin-left"
                      style={{ width: `${(c.p50 / max) * 100}%` }}
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, margin: "-30px" }}
                      transition={{ duration: 0.8, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                  <span className="text-right num text-sm font-medium text-fg">{m.compact(c.p50)}</span>
                  <span className="text-right num text-sm text-fg-subtle">{m.compact(c.p90)}</span>
                </Link>
              );
            })}
            <div className="grid grid-cols-[24px_minmax(96px,150px)_minmax(48px,1fr)_64px_64px] sm:grid-cols-[32px_180px_minmax(64px,1fr)_92px_92px] items-center gap-2 sm:gap-4 px-2 sm:px-3 pt-2 t-eyebrow text-fg-subtle">
              <span></span><span></span><span></span><span className="text-right">P50</span><span className="text-right">P90</span>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* AI analyst panel */}
      <AICard
        title="AI analyst"
        subtitle="Auto-generated from the latest dataset snapshot"
        className="col-span-12 lg:col-span-5"
      >
        <InsightStream
          insights={[
            `Median TC across all tracked roles is ${m.compact(data.overall.p50)}. Top decile clears ${m.compact(data.overall.p90)}.`,
            `${data.ranked[0]?.name} leads the pack on median TC. ${data.ranked[1]?.name} trails by ${((((data.ranked[0]?.p50 ?? 0) - (data.ranked[1]?.p50 ?? 0)) / Math.max(1, data.ranked[1]?.p50)) * 100).toFixed(0)}%.`,
            `Spread (P90/P25) is ${spread.toFixed(1)}× — top performers earn that many times the bottom quartile.`,
          ]}
        />
      </AICard>
    </>
  );
}
