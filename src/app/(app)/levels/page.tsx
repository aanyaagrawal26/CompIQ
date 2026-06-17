"use client";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CompanyMark } from "@/components/ui/logo";
import { Input } from "@/components/ui/input";
import { useMoney } from "@/lib/use-money";
import { cn } from "@/lib/utils";
import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

interface Entry {
  companySlug: string;
  companyName: string;
  logoColor: string | null;
  levelName: string;
  yoeMin: number | null;
  yoeMax: number | null;
  p50: number;
  n: number;
}
interface Row { rank: number; label: string; entries: Entry[] }

export default function LevelsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [search, setSearch] = useState("");
  const [highlightedRank, setHighlightedRank] = useState<number | null>(null);
  const m = useMoney();

  useEffect(() => {
    fetch("/api/levels").then((r) => r.json()).then((d) => setRows(d.rows));
  }, []);

  const matched = useMemo(() => {
    if (!search.trim()) return null;
    const q = search.toLowerCase();
    for (const row of rows) {
      for (const e of row.entries) {
        if (
          e.levelName.toLowerCase().includes(q) ||
          e.companyName.toLowerCase().includes(q) ||
          `${e.companyName} ${e.levelName}`.toLowerCase().includes(q) ||
          row.label.toLowerCase().includes(q)
        ) {
          return { rank: row.rank, entry: e };
        }
      }
    }
    return null;
  }, [search, rows]);

  useEffect(() => { if (matched) setHighlightedRank(matched.rank); }, [matched]);

  return (
    <>
      <PageHeader
        eyebrow="Level equivalency"
        title="Cross-company level explorer"
        description="Map any level to its equivalents across other companies — calibrated by canonical industry rank, years of experience, and compensation bands."
      />

      <div className="px-4 sm:px-8 pb-12 flex flex-col gap-6">
        <Card className="sticky top-16 z-10 px-6 py-5">
          <div className="relative max-w-lg">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-subtle" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Try "Google L5", "Meta E4", "Amazon SDE II", "Staff"…'
              className="h-11 pl-10 text-base"
            />
          </div>
          {matched && (
            <div className="text-sm text-fg-muted mt-3.5 flex items-center gap-2.5">
              <Badge tone="accent">{matched.entry.companyName} {matched.entry.levelName}</Badge>
              <ArrowRight className="w-3.5 h-3.5" />
              <span>maps to the <strong className="text-fg">{rows.find((r) => r.rank === matched.rank)?.label}</strong> tier</span>
            </div>
          )}
        </Card>

        <div className="flex flex-col gap-4">
          {rows.map((row) => (
            <Card
              key={row.rank}
              className={cn(
                "transition-all duration-300 overflow-hidden",
                highlightedRank === row.rank && "border-accent/50 shadow-[0_0_0_1px_hsl(var(--accent)/0.3),0_8px_32px_-8px_hsl(var(--accent)/0.4)]",
              )}
            >
              <div className="px-6 py-4 hairline-b flex items-center justify-between">
                <div>
                  <div className="t-h3 text-base">{row.label}</div>
                  <div className="text-xs text-fg-subtle mt-0.5">Canonical rank {row.rank}</div>
                </div>
                <Badge tone="outline">{row.entries.length} equivalent levels</Badge>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 p-5">
                {row.entries.map((e) => {
                  const isMatch = matched?.entry.companySlug === e.companySlug && matched.entry.levelName === e.levelName;
                  return (
                    <Link
                      key={`${e.companySlug}-${e.levelName}`}
                      href={`/companies/${e.companySlug}`}
                      className={cn(
                        "rounded-xl border border-border bg-elevated/40 p-4 hover:border-accent/40 transition-colors",
                        isMatch && "border-accent ring-1 ring-accent/40",
                      )}
                    >
                      <div className="flex items-center gap-2.5 mb-3">
                        <CompanyMark name={e.companyName} color={e.logoColor} size={26} />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold truncate">{e.companyName}</div>
                          <div className="text-xs text-fg-subtle mt-0.5">{e.yoeMin}-{e.yoeMax}y</div>
                        </div>
                        <Badge tone={isMatch ? "accent" : "default"}>{e.levelName}</Badge>
                      </div>
                      <div className="flex items-end justify-between">
                        <span className="text-xs text-fg-subtle">Median TC</span>
                        <span className="num text-base font-medium">{m.compact(e.p50)}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
