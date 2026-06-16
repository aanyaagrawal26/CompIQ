"use client";
import { motion } from "framer-motion";
import { useMoney } from "@/lib/use-money";
import { ArrowUpRight, Sparkles } from "lucide-react";

export interface HeroPreviewProps {
  median: number;
  p90: number;
  topCompany?: { name: string; logoColor: string | null; p50: number };
  topLevel?: { label: string; p50: number };
}

export function HeroPreview({ median, p90, topCompany, topLevel }: HeroPreviewProps) {
  const m = useMoney();

  const company = topCompany ?? {
    name: "No company yet",
    logoColor: null,
    p50: 0,
  };

  const level = topLevel ?? {
    label: "No level yet",
    p50: 0,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="relative"
    >
      <div className="absolute -inset-8 bg-gradient-to-br from-accent/20 via-transparent to-secondary/20 blur-3xl opacity-60 pointer-events-none" />

      <div className="relative rounded-3xl border border-border bg-panel/80 backdrop-blur-xl shadow-2xl overflow-hidden">
        <div className="h-10 hairline-b flex items-center gap-2 px-4 bg-elevated/40">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-danger/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-warn/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-success/60" />
          </div>
          <div className="text-xs text-fg-subtle mx-auto">compiq.io / dashboard</div>
        </div>

        <div className="p-6 grid grid-cols-12 gap-4">
          <div className="col-span-12 grid grid-cols-3 gap-3">
            {[
              { label: "Median TC", value: m.compact(median ?? 0), tone: "accent" as const },
              { label: "Top decile", value: m.compact(p90 ?? 0), tone: "default" as const },
              { label: "Entries", value: "0", tone: "default" as const },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.08 }}
                className="rounded-xl border border-border bg-elevated/50 px-4 py-3"
              >
                <div className="t-eyebrow">{s.label}</div>
                <div className={`t-metric text-2xl mt-1.5 ${s.tone === "accent" ? "text-accent" : "text-fg"}`}>
                  {s.value}
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="col-span-12 rounded-xl border border-border bg-elevated/30 p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="t-eyebrow">Compensation ladder</div>
                <div className="text-sm font-medium mt-0.5" style={{ color: company.logoColor ?? undefined }}>
                  {company.name}
                </div>
              </div>
              <div className="text-right">
                <div className="t-eyebrow">Median</div>
                <div className="t-metric text-lg mt-0.5">{m.compact(company.p50)}</div>
              </div>
            </div>

            <div className="flex items-end gap-2 h-32 mt-4">
              {[40, 55, 72, 88, 100].map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ delay: 0.7 + i * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="flex-1 rounded-md bg-gradient-to-t from-accent/30 to-accent/80 relative overflow-hidden"
                >
                  <div className="absolute inset-x-0 top-0 h-px bg-accent/60" />
                </motion.div>
              ))}
            </div>

            <div className="flex items-center justify-between mt-2 text-xs text-fg-subtle num">
              <span>L3</span><span>L4</span><span>L5</span><span>L6</span><span>L7</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
            className="col-span-12 rounded-xl border border-accent/30 bg-accent/[0.06] px-4 py-3 flex items-start gap-3"
          >
            <div className="w-7 h-7 rounded-lg bg-accent/15 border border-accent/30 flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-accent" />
            </div>

            <div className="flex-1 text-sm text-fg-muted leading-snug">
              <span className="text-fg font-medium">{level.label}</span> median is{" "}
              <span className="text-accent font-medium">{m.compact(level.p50)}</span> — equity drives most of the gap vs Google L4.
            </div>

            <ArrowUpRight className="w-4 h-4 text-fg-subtle" />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}