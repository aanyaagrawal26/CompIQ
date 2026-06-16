import { PageHeader } from "@/components/layout/page-header";
import { prisma } from "@/lib/prisma";
import { summarize } from "@/lib/percentiles";
import { CompaniesList } from "./companies-list";

export const dynamic = "force-dynamic";

async function getCompanies() {
  const rows = await prisma.company.findMany({
    include: {
      salaries: { select: { totalComp: true } },
      _count: { select: { salaries: true, levels: true } },
    },
    orderBy: { name: "asc" },
  });
  return rows.map((c) => {
    const s = summarize(c.salaries.map((x) => x.totalComp));
    return {
      slug: c.slug, name: c.name, industry: c.industry, hqLocation: c.hqLocation, logoColor: c.logoColor,
      employees: c.employees, entries: c._count.salaries, levels: c._count.levels,
      p50: Math.round(s.p50), p90: Math.round(s.p90),
    };
  });
}

export default async function CompaniesPage() {
  const companies = await getCompanies();
  return (
    <>
      <PageHeader
        eyebrow="Companies"
        title="Company intelligence"
        description="Every tracked company — median compensation, level density, and submission counts at a glance."
      />
      <CompaniesList companies={companies} />
    </>
  );
}
