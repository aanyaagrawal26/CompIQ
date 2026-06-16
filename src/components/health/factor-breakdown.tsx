"use client";
import { motion } from "framer-motion";

export interface Factor {
  id: string;
  label: string;
  score: number;
  weight: number;
  explanation: string;
}

export function FactorBreakdown({ factors }: { factors: Factor[] }) {
  return (
    <div className="flex flex-col gap-4">
      {factors.map((f, i) => (
        <motion.div
          key={f.id}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 * i }}
          className="flex flex-col gap-1.5"
        >
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="text-fg">{f.label}</span>
              <span className="text-2xs text-fg-subtle">weight {(f.weight * 100).toFixed(0)}%</span>
            </div>
            <span className="num font-medium" style={{ color: scoreColor(f.score) }}>{f.score}</span>
          </div>
          <div className="h-1.5 rounded-full bg-elevated overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: scoreColor(f.score) }}
              initial={{ width: 0 }}
              animate={{ width: `${f.score}%` }}
              transition={{ duration: 0.7, delay: 0.15 + 0.1 * i, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          <p className="text-2xs text-fg-muted leading-snug">{f.explanation}</p>
        </motion.div>
      ))}
    </div>
  );
}

function scoreColor(s: number) {
  if (s >= 85) return "hsl(158 64% 52%)";
  if (s >= 70) return "hsl(158 50% 55%)";
  if (s >= 55) return "hsl(38 92% 56%)";
  return "hsl(0 72% 60%)";
}
