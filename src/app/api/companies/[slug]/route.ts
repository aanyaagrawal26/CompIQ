import { prisma } from "@/lib/prisma";
import { groupBy, summarize } from "@/lib/percentiles";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const company = await prisma.company.findUnique({
    where: { slug },
    include: {
      levels: { orderBy: { rank: "asc" } },
      salaries: {
        include: {
          level: { select: { id: true, name: true, rank: true } },
          role: { select: { slug: true, name: true } },
          location: { select: { slug: true, city: true, country: true, countryCode: true, costIndex: true } },
        },
      },
    },
  });

  if (!company) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const totals = company.salaries.map((s) => s.totalComp);
  const overall = summarize(totals);

  // Compensation ladder — percentile bands per level
  const byLevel = groupBy(company.salaries, (s) => s.level.id);
  const ladder = company.levels.map((lvl) => {
    const entries = byLevel.get(lvl.id) ?? [];
    const stats = summarize(entries.map((e) => e.totalComp));
    return {
      levelId: lvl.id,
      name: lvl.name,
      rank: lvl.rank,
      yoeMin: lvl.yoeMin,
      yoeMax: lvl.yoeMax,
      n: stats.n,
      p25: Math.round(stats.p25),
      p50: Math.round(stats.p50),
      p75: Math.round(stats.p75),
      p90: Math.round(stats.p90),
    };
  });

  // Top-paying locations (by median for this company)
  const byLocation = groupBy(company.salaries, (s) => s.location.slug);
  const topLocations = Array.from(byLocation.entries())
    .map(([locSlug, entries]) => {
      const stats = summarize(entries.map((e) => e.totalComp));
      const first = entries[0];
      return {
        slug: locSlug,
        city: first.location.city,
        country: first.location.country,
        countryCode: first.location.countryCode,
        p50: Math.round(stats.p50),
        n: stats.n,
      };
    })
    .sort((a, b) => b.p50 - a.p50);

  // Role distribution by count + median total
  const byRole = groupBy(company.salaries, (s) => s.role.slug);
  const roles = Array.from(byRole.entries()).map(([roleSlug, entries]) => {
    const stats = summarize(entries.map((e) => e.totalComp));
    return {
      slug: roleSlug,
      name: entries[0].role.name,
      n: stats.n,
      p50: Math.round(stats.p50),
    };
  }).sort((a, b) => b.n - a.n);

  // Average compensation mix (across all entries)
  const sums = company.salaries.reduce(
    (acc, s) => {
      acc.base += s.baseSalary;
      acc.bonus += s.bonus;
      acc.equity += s.equity;
      acc.signOn += Math.round(s.signOn / 4);
      return acc;
    },
    { base: 0, bonus: 0, equity: 0, signOn: 0 },
  );
  const mix = [
    { name: "Base", value: Math.round(sums.base / company.salaries.length) },
    { name: "Equity", value: Math.round(sums.equity / company.salaries.length) },
    { name: "Bonus", value: Math.round(sums.bonus / company.salaries.length) },
    { name: "Sign-on (amortized)", value: Math.round(sums.signOn / company.salaries.length) },
  ];

  // Trend over submission years
  const byYear = groupBy(company.salaries, (s) => s.submittedAt.getUTCFullYear());
  const trend = Array.from(byYear.entries())
    .map(([year, entries]) => ({ year, p50: Math.round(summarize(entries.map((e) => e.totalComp)).p50) }))
    .sort((a, b) => a.year - b.year);

  return NextResponse.json({
    company: {
      slug: company.slug, name: company.name, industry: company.industry, hqLocation: company.hqLocation,
      description: company.description, employees: company.employees, founded: company.founded,
      logoColor: company.logoColor,
    },
    overall: { ...overall, p25: Math.round(overall.p25), p50: Math.round(overall.p50), p75: Math.round(overall.p75), p90: Math.round(overall.p90), mean: Math.round(overall.mean) },
    ladder,
    topLocations: topLocations.slice(0, 6),
    roles,
    mix,
    trend,
  });
}
