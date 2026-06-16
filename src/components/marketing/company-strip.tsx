"use client";
import { useMoney } from "@/lib/use-money";
import { CompanyMark } from "@/components/ui/logo";

interface Row { slug: string; name: string; logoColor: string | null; p50: number }

export function CompanyStrip({ companies }: { companies: Row[] }) {
  const m = useMoney();
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
      {companies.map((c) => (
        <div key={c.slug} className="rounded-xl border border-border bg-panel/40 px-3.5 py-3 flex items-center gap-3">
          <CompanyMark name={c.name} color={c.logoColor} size={28} />
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{c.name}</div>
            <div className="text-xs text-fg-subtle num">{m.compact(c.p50)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
