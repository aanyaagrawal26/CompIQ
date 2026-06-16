"use client";
import { useMoney } from "@/lib/use-money";

export function LocationHeatmap({
  rows,
}: {
  rows: { slug: string; city: string; country: string; countryCode: string; p50: number; n: number }[];
}) {
  const m = useMoney();
  const max = Math.max(...rows.map((r) => r.p50), 1);
  return (
    <div className="flex flex-col gap-2.5">
      {rows.map((r) => (
        <div key={r.slug} className="grid grid-cols-[160px_1fr_100px] items-center gap-3 text-sm">
          <div className="flex items-center gap-2 text-fg">
            {r.city} <span className="text-fg-subtle text-xs num">{r.countryCode}</span>
          </div>
          <div className="h-3 rounded-full bg-elevated overflow-hidden relative">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-secondary/60 to-accent"
              style={{ width: `${(r.p50 / max) * 100}%` }}
            />
          </div>
          <div className="text-right num text-fg font-medium">{m.compact(r.p50)}</div>
        </div>
      ))}
    </div>
  );
}
