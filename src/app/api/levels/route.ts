import { prisma } from "@/lib/prisma";
import { summarize } from "@/lib/percentiles";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Returns the full cross-company level matrix indexed by canonical rank.
 * Each row = one rank (e.g. "Senior"), with one entry per company at that rank
 * including median TC for quick comparison.
 */
export async function GET() {
  const levels = await prisma.level.findMany({
    include: {
      company: { select: { slug: true, name: true, logoColor: true } },
      salaries: { select: { totalComp: true } },
    },
    orderBy: [{ rank: "asc" }, { company: { name: "asc" } }],
  });

  const matrix = new Map<number, {
    rank: number;
    label: string;
    entries: { companySlug: string; companyName: string; logoColor: string | null; levelName: string; yoeMin: number | null; yoeMax: number | null; p50: number; n: number }[];
  }>();

  const rankLabel: Record<number, string> = {
    3: "Junior", 4: "Mid-level", 5: "Senior", 6: "Staff", 7: "Principal", 8: "Senior Principal",
  };

  for (const lvl of levels) {
    const stats = summarize(lvl.salaries.map((s) => s.totalComp));
    const existing = matrix.get(lvl.rank);
    const entry = {
      companySlug: lvl.company.slug,
      companyName: lvl.company.name,
      logoColor: lvl.company.logoColor,
      levelName: lvl.name,
      yoeMin: lvl.yoeMin,
      yoeMax: lvl.yoeMax,
      p50: Math.round(stats.p50),
      n: stats.n,
    };
    if (existing) existing.entries.push(entry);
    else matrix.set(lvl.rank, { rank: lvl.rank, label: rankLabel[lvl.rank] ?? `Rank ${lvl.rank}`, entries: [entry] });
  }

  const rows = Array.from(matrix.values()).sort((a, b) => a.rank - b.rank);
  return NextResponse.json({ rows });
}
