import { prisma } from "@/lib/prisma";
import { summarize } from "@/lib/percentiles";
import { compareInsights } from "@/lib/insights";
import { effectiveComp, purchasingPowerInsight } from "@/lib/effective-comp";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface Selection { company: string; level: string; location: string }

async function summarizeSelection(sel: Selection) {
  const entries = await prisma.salaryEntry.findMany({
    where: {
      company: { slug: sel.company },
      level: { name: sel.level },
      location: { slug: sel.location },
    },
    include: {
      company: { select: { name: true, logoColor: true } },
      level: { select: { name: true, rank: true } },
      location: { select: { slug: true, city: true, country: true, costIndex: true } },
    },
  });

  if (!entries.length) {
    return null;
  }
  const totals = entries.map((e) => e.totalComp);
  const bases = entries.map((e) => e.baseSalary);
  const bonuses = entries.map((e) => e.bonus);
  const equities = entries.map((e) => e.equity);
  const signOns = entries.map((e) => e.signOn);
  const totalStats = summarize(totals);

  const first = entries[0];
  const total = Math.round(totalStats.p50);
  const costIndex = first.location.costIndex || 1;
  return {
    company: first.company.name,
    logoColor: first.company.logoColor,
    level: first.level.name,
    rank: first.level.rank,
    location: first.location.city,
    locationSlug: first.location.slug,
    costIndex,
    n: entries.length,
    base: Math.round(bases.reduce((a, b) => a + b, 0) / bases.length),
    bonus: Math.round(bonuses.reduce((a, b) => a + b, 0) / bonuses.length),
    equity: Math.round(equities.reduce((a, b) => a + b, 0) / equities.length),
    signOn: Math.round(signOns.reduce((a, b) => a + b, 0) / signOns.length),
    total,
    effective: effectiveComp(total, costIndex),
    p25: Math.round(totalStats.p25),
    p75: Math.round(totalStats.p75),
    p90: Math.round(totalStats.p90),
  };
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as { a: Selection; b: Selection };
  const [a, b] = await Promise.all([summarizeSelection(body.a), summarizeSelection(body.b)]);
  if (!a || !b) return NextResponse.json({ error: "no_data", a, b }, { status: 404 });

  // Market percentile relative to the union of both pools
  const insights = compareInsights({
    a: { company: a.company, level: a.level, location: a.location, base: a.base, bonus: a.bonus, equity: a.equity, total: a.total },
    b: { company: b.company, level: b.level, location: b.location, base: b.base, bonus: b.bonus, equity: b.equity, total: b.total },
  });

  // Surface the cost-of-living read whenever the two offers sit in different markets.
  if (a.locationSlug !== b.locationSlug) {
    insights.push(purchasingPowerInsight(a, b));
  }

  return NextResponse.json({ a, b, insights });
}
