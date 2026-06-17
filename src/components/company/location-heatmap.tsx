"use client";
import { motion } from "framer-motion";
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
      {rows.map((r, i) => (
        <div
          key={r.slug}
          className="grid grid-cols-[140px_1fr_92px] sm:grid-cols-[160px_1fr_100px] items-center gap-3 text-sm group"
        >
          <div className="flex items-center gap-2 text-fg min-w-0">
            <span className="truncate">{r.city}</span>
            <span className="text-fg-subtle text-xs num shrink-0">{r.countryCode}</span>
          </div>
          <div className="h-3 rounded-full bg-elevated overflow-hidden relative">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-secondary/60 to-accent"
              initial={{ width: 0 }}
              whileInView={{ width: `${(r.p50 / max) * 100}%` }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.8, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          <div className="text-right num text-fg font-medium">{m.compact(r.p50)}</div>
        </div>
      ))}
    </div>
  );
}
