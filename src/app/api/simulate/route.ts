import { prisma } from "@/lib/prisma";
import { summarize } from "@/lib/percentiles";
import { simulateAll, type LadderRung } from "@/lib/simulator";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface Body {
  company: string;
  level: string;
  location?: string;
  role?: string;
  yoe: number;
  currentTotal?: number; // optional — if missing, we use the level's market median
  years?: number;
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Body;
  const years = body.years ?? 10;

  // Resolve starting level
  const startLevel = await prisma.level.findFirst({
    where: { company: { slug: body.company }, name: body.level },
  });
  if (!startLevel) return NextResponse.json({ error: "invalid_level" }, { status: 400 });

  // Pull the canonical industry ladder by aggregating *all* companies, per rank.
  // This makes the projection scenario-agnostic — even the "stay" scenario
  // can advance into ranks the user's current company doesn't formally name.
  const allLevels = await prisma.level.findMany({
    include: {
      salaries: {
        where: {
          ...(body.role ? { role: { slug: body.role } } : {}),
          ...(body.location ? { location: { slug: body.location } } : {}),
        },
        select: { totalComp: true },
      },
    },
  });

  const byRank = new Map<number, { rank: number; totals: number[]; names: Set<string> }>();
  for (const lvl of allLevels) {
    if (!byRank.has(lvl.rank)) byRank.set(lvl.rank, { rank: lvl.rank, totals: [], names: new Set() });
    const bucket = byRank.get(lvl.rank)!;
    bucket.totals.push(...lvl.salaries.map((s) => s.totalComp));
    bucket.names.add(lvl.name);
  }

  // Prefer the user's own company's level names where possible.
  const userCompanyLevels = await prisma.level.findMany({
    where: { company: { slug: body.company } },
    select: { name: true, rank: true },
  });
  const preferredName = new Map(userCompanyLevels.map((l) => [l.rank, l.name]));

  const ladder: LadderRung[] = Array.from(byRank.values())
    .filter((b) => b.totals.length > 0)
    .map((b) => ({
      rank: b.rank,
      name: preferredName.get(b.rank) ?? Array.from(b.names)[0] ?? `Rank ${b.rank}`,
      p50: Math.round(summarize(b.totals).p50),
    }))
    .sort((a, b) => a.rank - b.rank);

  const startRung = ladder.find((r) => r.rank === startLevel.rank);
  const startTotal = body.currentTotal ?? startRung?.p50 ?? 0;

  const scenarios = simulateAll({
    startTotal,
    startRank: startLevel.rank,
    ladder,
    years,
  });

  return NextResponse.json({ scenarios, ladder, startRank: startLevel.rank, startTotal });
}
