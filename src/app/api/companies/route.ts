import { prisma } from "@/lib/prisma";
import { summarize } from "@/lib/percentiles";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const companies = await prisma.company.findMany({
    include: {
      salaries: { select: { totalComp: true, levelId: true } },
      _count: { select: { salaries: true, levels: true } },
    },
    orderBy: { name: "asc" },
  });

  const summary = companies.map((c) => {
    const totals = c.salaries.map((s) => s.totalComp);
    const stats = summarize(totals);
    return {
      slug: c.slug,
      name: c.name,
      industry: c.industry,
      hqLocation: c.hqLocation,
      logoColor: c.logoColor,
      employees: c.employees,
      entries: c._count.salaries,
      levels: c._count.levels,
      p50: Math.round(stats.p50),
      p90: Math.round(stats.p90),
    };
  });

  return NextResponse.json({ companies: summary });
}
