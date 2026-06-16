import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const [companies, roles, locations, levels] = await Promise.all([
    prisma.company.findMany({ select: { slug: true, name: true, logoColor: true }, orderBy: { name: "asc" } }),
    prisma.role.findMany({ select: { slug: true, name: true, family: true }, orderBy: { name: "asc" } }),
    prisma.location.findMany({ select: { slug: true, city: true, country: true, countryCode: true }, orderBy: { city: "asc" } }),
    prisma.level.findMany({
      select: { name: true, rank: true, company: { select: { slug: true, name: true } } },
      orderBy: [{ rank: "asc" }, { name: "asc" }],
    }),
  ]);

  // Deduplicate level names across companies
  const levelNames = Array.from(new Set(levels.map((l) => l.name))).sort();

  return NextResponse.json({ companies, roles, locations, levelNames });
}
