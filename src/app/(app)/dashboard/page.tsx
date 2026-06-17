import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { summarize } from "@/lib/percentiles";
import { ArrowRight, GitCompare, Layers, LineChart, Sparkles, TableProperties, TrendingUp } from "lucide-react";
import Link from "next/link";
import { DashboardClient } from "./dashboard-client";
import { SavedWorkspace } from "@/components/dashboard/saved-workspace";

export const dynamic = "force-dynamic";

async function getOverview() {
  const [salaryCount, companyCount, allSalaries, topCompanies] = await Promise.all([
    prisma.salaryEntry.count(),
    prisma.company.count(),
    prisma.salaryEntry.findMany({ select: { totalComp: true } }),
    prisma.company.findMany({
      include: { salaries: { select: { totalComp: true } }, _count: { select: { salaries: true } } },
    }),
  ]);

  const overall = summarize(allSalaries.map((s) => s.totalComp));
  const ranked = topCompanies
    .map((c) => {
      const stats = summarize(c.salaries.map((s) => s.totalComp));
      return {
        slug: c.slug, name: c.name, logoColor: c.logoColor,
        p50: Math.round(stats.p50), p90: Math.round(stats.p90),
        n: c._count.salaries,
      };
    })
    .sort((a, b) => b.p50 - a.p50);

  return {
    salaryCount,
    companyCount,
    overall: {
      n: overall.n,
      p25: Math.round(overall.p25),
      p50: Math.round(overall.p50),
      p75: Math.round(overall.p75),
      p90: Math.round(overall.p90),
    },
    ranked,
  };
}

export default async function DashboardPage() {
  const data = await getOverview();

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title="Compensation intelligence at a glance"
        description="Market percentiles, top movers, and an AI summary of what stands out today."
      />

      <div className="px-4 sm:px-8 pb-12 grid grid-cols-12 gap-5">
        <DashboardClient data={data} />

        <SavedWorkspace />

        <FeatureTile href="/explorer" icon={TableProperties} title="Explorer" description="Filter ~4.3k entries by company, role, level, location." accent />
        <FeatureTile href="/companies" icon={Sparkles} title="Companies" description="Per-company intelligence — ladder, percentiles, trends." />
        <FeatureTile href="/levels" icon={Layers} title="Levels" description="Cross-company equivalencies — L4 ↔ E4 ↔ SDE II." />
        <FeatureTile href="/compare" icon={GitCompare} title="Compare" description="Stack two offers — structural AI diff included." />
        <FeatureTile href="/simulator" icon={LineChart} title="Simulator" description="Project a 5y and 10y compensation trajectory." />
        <FeatureTile href="/health-score" icon={TrendingUp} title="Health score" description="0-100 score with negotiation target range." />
      </div>
    </>
  );
}

function FeatureTile({
  href, icon: Icon, title, description, accent,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  accent?: boolean;
}) {
  return (
    <Link href={href} className="col-span-12 sm:col-span-6 lg:col-span-4 group">
      <Card className="lift gradient-border p-5 h-full hover:border-accent/40 transition-all duration-300">
        <div className="flex items-center justify-between">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${accent ? "bg-accent/10 border border-accent/30" : "bg-elevated border border-border"}`}>
            <Icon className={`w-5 h-5 ${accent ? "text-accent" : "text-fg-muted"}`} />
          </div>
          <ArrowRight className="w-4 h-4 text-fg-subtle group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
        </div>
        <div className="mt-4 t-h3">{title}</div>
        <div className="text-sm text-fg-muted mt-1.5 leading-relaxed">{description}</div>
      </Card>
    </Link>
  );
}
