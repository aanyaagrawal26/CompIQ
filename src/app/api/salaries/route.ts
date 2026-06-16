import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(10, Number(searchParams.get("pageSize") ?? 50)));
  const sort = searchParams.get("sort") ?? "totalComp";
  const order = (searchParams.get("order") ?? "desc") as "asc" | "desc";

  const where: Prisma.SalaryEntryWhereInput = {};
  const company = searchParams.get("company");
  const role = searchParams.get("role");
  const level = searchParams.get("level");
  const location = searchParams.get("location");
  const minTotal = searchParams.get("minTotal");
  const maxTotal = searchParams.get("maxTotal");
  const minYoe = searchParams.get("minYoe");

  if (company) where.company = { slug: company };
  if (role) where.role = { slug: role };
  if (level) where.level = { name: level };
  if (location) where.location = { slug: location };
  if (minTotal || maxTotal) {
    where.totalComp = {};
    if (minTotal) (where.totalComp as { gte?: number }).gte = Number(minTotal);
    if (maxTotal) (where.totalComp as { lte?: number }).lte = Number(maxTotal);
  }
  if (minYoe) where.yoe = { gte: Number(minYoe) };

  const orderBy: Prisma.SalaryEntryOrderByWithRelationInput =
    sort === "company" ? { company: { name: order } }
    : sort === "level" ? { level: { rank: order } }
    : sort === "location" ? { location: { city: order } }
    : sort === "yoe" ? { yoe: order }
    : sort === "baseSalary" ? { baseSalary: order }
    : { totalComp: order };

  const [items, total] = await Promise.all([
    prisma.salaryEntry.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        company: { select: { name: true, slug: true, logoColor: true } },
        role: { select: { name: true, slug: true } },
        level: { select: { name: true, rank: true } },
        location: { select: { city: true, country: true, countryCode: true, slug: true } },
      },
    }),
    prisma.salaryEntry.count({ where }),
  ]);

  return NextResponse.json({ items, total, page, pageSize });
}
