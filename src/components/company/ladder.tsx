"use client";
import { motion } from "framer-motion";
import { useMoney } from "@/lib/use-money";

export interface LadderLevel {
  levelId: string;
  name: string;
  rank: number;
  yoeMin: number | null;
  yoeMax: number | null;
  n: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
}

/** Visual compensation ladder — a stack of percentile bars per level. */
export function Ladder({ levels }: { levels: LadderLevel[] }) {
  const m = useMoney();
  const max = Math.max(...levels.map((l) => l.p90 || 0), 1);

  return (
    <div className="flex flex-col gap-3">
      {levels.map((lvl, i) => (
        <div key={lvl.levelId} className="grid grid-cols-[72px_1fr_96px] sm:grid-cols-[90px_1fr_120px] items-center gap-3 sm:gap-5">
          <div>
            <div className="text-sm font-semibold">{lvl.name}</div>
            <div className="text-xs text-fg-subtle mt-0.5">
              {lvl.yoeMin}-{lvl.yoeMax}y · n={lvl.n}
            </div>
          </div>

          <div className="relative h-10 rounded-lg bg-elevated/60 border border-border overflow-hidden">
            {/* Percentile range p25 → p90 */}
            <motion.div
              className="absolute top-0 bottom-0 bg-accent/15 border-l border-r border-accent/30"
              initial={{ opacity: 0, scaleX: 0.6 }}
              whileInView={{ opacity: 1, scaleX: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.7, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
              style={{
                transformOrigin: "left",
                left: `${(lvl.p25 / max) * 100}%`,
                width: `${((lvl.p90 - lvl.p25) / max) * 100}%`,
              }}
            />
            {/* Median tick */}
            <motion.div
              className="absolute top-0 bottom-0 w-0.5 bg-accent shadow-[0_0_12px_hsl(var(--accent))]"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 + i * 0.06 }}
              style={{ left: `calc(${(lvl.p50 / max) * 100}% - 1px)` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 text-sm num text-accent font-semibold px-1.5"
              style={{ left: `calc(${(lvl.p50 / max) * 100}% + 6px)` }}
            >
              {m.compact(lvl.p50)}
            </div>
          </div>

          <div className="text-right num text-xs text-fg-muted">
            P75 <span className="text-fg font-medium">{m.compact(lvl.p75)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
