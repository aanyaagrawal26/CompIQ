import { PageHeader } from "@/components/layout/page-header";
import { prisma } from "@/lib/prisma";
import { groupBy, summarize } from "@/lib/percentiles";
import { computeRadar } from "@/lib/radar";
import { computeCompanyIntel } from "@/lib/company-intel";
import type { CompanyInsightInput } from "@/lib/insights";
import { notFound } from "next/navigation";
import { CompanyMark } from "@/components/ui/logo";
import { SaveCompanyButton } from "@/components/company/save-company-button";
import { CompanyDetailClient } from "./company-client";

export const dynamic = "force-dynamic";

async function getData(slug: string) {
  const company = await prisma.company.findUnique({
    where: { slug },
    include: {
      levels: { orderBy: { rank: "asc" } },
      salaries: {
        include: {
          level: { select: { id: true, name: true, rank: true } },
          role: { select: { slug: true, name: true } },
          location: { select: { slug: true, city: true, country: true, countryCode: true } },
        },
      },
    },
  });
  if (!company) return null;

  const totals = company.salaries.map((s) => s.totalComp);
  const overall = summarize(totals);

  const byLevel = groupBy(company.salaries, (s) => s.level.id);
  const ladder = company.levels.map((lvl) => {
    const stats = summarize((byLevel.get(lvl.id) ?? []).map((e) => e.totalComp));
    return {
      levelId: lvl.id, name: lvl.name, rank: lvl.rank, yoeMin: lvl.yoeMin, yoeMax: lvl.yoeMax,
      n: stats.n, p25: Math.round(stats.p25), p50: Math.round(stats.p50),
      p75: Math.round(stats.p75), p90: Math.round(stats.p90),
    };
  });

  const byLocation = groupBy(company.salaries, (s) => s.location.slug);
  const locationStats = Array.from(byLocation.entries())
    .map(([locSlug, entries]) => {
      const stats = summarize(entries.map((e) => e.totalComp));
      const f = entries[0].location;
      return { slug: locSlug, city: f.city, country: f.country, countryCode: f.countryCode, p50: Math.round(stats.p50), n: stats.n };
    })
    .sort((a, b) => b.p50 - a.p50);

  const byRole = groupBy(company.salaries, (s) => s.role.slug);
  const roles = Array.from(byRole.entries())
    .map(([slug, entries]) => ({
      slug, name: entries[0].role.name, n: entries.length,
      p50: Math.round(summarize(entries.map((e) => e.totalComp)).p50),
    }))
    .sort((a, b) => b.n - a.n);

  const sums = company.salaries.reduce(
    (acc, s) => { acc.base += s.baseSalary; acc.bonus += s.bonus; acc.equity += s.equity; acc.signOn += Math.round(s.signOn / 4); return acc; },
    { base: 0, bonus: 0, equity: 0, signOn: 0 },
  );
  const n = company.salaries.length;
  const mix = [
    { name: "Base", value: Math.round(sums.base / n) },
    { name: "Equity", value: Math.round(sums.equity / n) },
    { name: "Bonus", value: Math.round(sums.bonus / n) },
    { name: "Sign-on (amortized)", value: Math.round(sums.signOn / n) },
  ];

  const byYear = groupBy(company.salaries, (s) => s.submittedAt.getUTCFullYear());
  const trend = Array.from(byYear.entries())
    .map(([year, e]) => ({ year, p50: Math.round(summarize(e.map((x) => x.totalComp)).p50) }))
    .sort((a, b) => a.year - b.year);

  // Cross-company market median (USD) for radar normalization
  const marketTotals = await prisma.salaryEntry.aggregate({ _avg: { totalComp: true } });
  const marketMedian = Math.round(marketTotals._avg.totalComp ?? overall.p50);

  // Cross-company medians (for competitiveness ranking) + market intelligence
  const allCompanies = await prisma.company.findMany({ select: { salaries: { select: { totalComp: true } } } });
  const allCompanyMedians = allCompanies
    .map((c) => Math.round(summarize(c.salaries.map((s) => s.totalComp)).p50))
    .filter((n) => n > 0);
  const intel = computeCompanyIntel({
    companyMedian: Math.round(overall.p50),
    allCompanyMedians,
    entriesByYear: Array.from(byYear.entries()).map(([year, e]) => ({ year, count: e.length })),
    ladderByRank: ladder.map((l) => ({ rank: l.rank, p50: l.p50 })),
    trend,
    marketMedian,
  });

  // Radar axes
  const radar = computeRadar({
    companyMedian: overall.p50,
    marketMedian,
    companyP90: overall.p90,
    totalsByRank: ladder.map((l) => ({ rank: l.rank, p50: l.p50 })),
    avgBase: sums.base / n,
    avgEquity: sums.equity / n,
    avgTotal: (sums.base + sums.bonus + sums.equity + sums.signOn) / n,
  });

  const equityShare = sums.equity / Math.max(1, sums.base + sums.bonus + sums.equity + sums.signOn);

  // Raw inputs only — the narrative text is generated on the client so it can be
  // formatted in the user's selected display currency.
  const narrativeInput: CompanyInsightInput = {
    name: company.name,
    median: Math.round(overall.p50),
    p25: Math.round(overall.p25),
    p90: Math.round(overall.p90),
    topLocation: locationStats[0] ? { city: locationStats[0].city, p50: locationStats[0].p50 } : null,
    bottomLocation: locationStats[locationStats.length - 1]
      ? { city: locationStats[locationStats.length - 1].city, p50: locationStats[locationStats.length - 1].p50 }
      : null,
    ladder: ladder.map((l) => ({ name: l.name, rank: l.rank, p50: l.p50 })),
    marketMedian,
    equityShare,
  };

  return {
    company: {
      slug: company.slug, name: company.name, industry: company.industry, hqLocation: company.hqLocation,
      description: company.description, employees: company.employees, founded: company.founded,
      logoColor: company.logoColor,
    },
    overall: {
      n: overall.n,
      p25: Math.round(overall.p25), p50: Math.round(overall.p50),
      p75: Math.round(overall.p75), p90: Math.round(overall.p90),
    },
    ladder,
    topLocations: locationStats.slice(0, 6),
    roles,
    mix,
    trend,
    radar,
    narrativeInput,
    intel,
  };
}

export default async function CompanyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getData(slug);
  if (!data) notFound();

  return (
    <>
      <PageHeader
        eyebrow="Company intelligence"
        title={
          <div className="flex items-center gap-3">
            <CompanyMark name={data.company.name} color={data.company.logoColor} size={40} />
            {data.company.name}
          </div>
        }
        description={
          <>
            <span>{data.company.description}</span>{" "}
            <span className="text-fg-subtle">
              {data.company.industry} · HQ {data.company.hqLocation} · est. {data.company.founded} · ~{(data.company.employees! / 1000).toFixed(0)}k employees
            </span>
          </>
        }
        actions={
          <SaveCompanyButton
            slug={data.company.slug}
            name={data.company.name}
            logoColor={data.company.logoColor}
            p50={data.overall.p50}
          />
        }
      />

      <CompanyDetailClient data={data} />
    </>
  );
}
