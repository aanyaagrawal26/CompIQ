import { prisma } from "@/lib/prisma";
import { summarize } from "@/lib/percentiles";
import { computeHealthScore } from "@/lib/health-score";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface Body {
  company: string;
  level: string;
  location: string;
  role: string;
  yoe: number;
  base: number;
  bonus: number;
  equity: number;
  signOn: number;
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Body;

  const [level, location] = await Promise.all([
    prisma.level.findFirst({ where: { company: { slug: body.company }, name: body.level } }),
    prisma.location.findUnique({ where: { slug: body.location } }),
  ]);

  if (!level || !location) {
    return NextResponse.json({ error: "invalid_selection" }, { status: 400 });
  }

  const market = await prisma.salaryEntry.findMany({
    where: { levelId: level.id, locationId: location.id, role: { slug: body.role } },
    select: { totalComp: true },
  });

  const stats = summarize(market.map((m) => m.totalComp));
  const offerTotal = body.base + body.bonus + body.equity + Math.round(body.signOn / 4);

  const result = computeHealthScore({
    offerTotal,
    base: body.base,
    bonus: body.bonus,
    equity: body.equity,
    yoe: body.yoe,
    levelYoeMin: level.yoeMin ?? 0,
    levelYoeMax: level.yoeMax ?? 20,
    costIndex: location.costIndex,
    market: stats,
  });

  return NextResponse.json({
    ...result,
    offerTotal,
    levelYoeMin: level.yoeMin ?? 0,
    levelYoeMax: level.yoeMax ?? 20,
    marketSummary: {
      n: stats.n,
      p25: Math.round(stats.p25),
      p50: Math.round(stats.p50),
      p75: Math.round(stats.p75),
      p90: Math.round(stats.p90),
    },
    suggestedTarget: {
      low: Math.round(Math.max(offerTotal, stats.p50)),
      high: Math.round(Math.max(offerTotal * 1.1, stats.p75)),
    },
  });
}
