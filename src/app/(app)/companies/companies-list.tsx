"use client";
import { Card } from "@/components/ui/card";
import { CompanyMark } from "@/components/ui/logo";
import { Badge } from "@/components/ui/badge";
import { useMoney } from "@/lib/use-money";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

interface Row {
  slug: string; name: string; industry: string | null; hqLocation: string | null;
  logoColor: string | null; employees: number | null;
  entries: number; levels: number; p50: number; p90: number;
}

export function CompaniesList({ companies }: { companies: Row[] }) {
  const m = useMoney();
  return (
    <div className="px-4 sm:px-8 pb-12 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {companies.map((c) => (
        <Link key={c.slug} href={`/companies/${c.slug}`} className="group h-full">
          <Card className="lift gradient-border p-6 h-full hover:border-accent/40 transition-all duration-300">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <CompanyMark name={c.name} color={c.logoColor} size={44} />
                <div>
                  <div className="t-h3 flex items-center gap-1.5">
                    {c.name}
                    <ArrowUpRight className="w-4 h-4 text-fg-subtle opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="text-sm text-fg-subtle mt-0.5">{c.industry} · {c.hqLocation}</div>
                </div>
              </div>
              <Badge tone="outline">{c.levels} levels</Badge>
            </div>

            <div className="grid grid-cols-2 gap-6 mt-6">
              <div>
                <div className="t-eyebrow">Median TC</div>
                <div className="text-2xl num font-medium mt-1.5">{m.compact(c.p50)}</div>
              </div>
              <div>
                <div className="t-eyebrow">Top decile</div>
                <div className="text-2xl num font-medium text-accent mt-1.5">{m.compact(c.p90)}</div>
              </div>
            </div>

            <div className="mt-5 pt-5 hairline-t flex items-center justify-between text-xs text-fg-subtle">
              <span>{c.entries.toLocaleString()} entries</span>
              {c.employees && <span>{(c.employees / 1000).toFixed(0)}k employees</span>}
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}
