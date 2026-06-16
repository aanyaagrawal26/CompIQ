"use client";
import { motion } from "framer-motion";

export function ScoreRing({ score, label }: { score: number; label?: string }) {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);
  const color =
    score >= 85 ? "hsl(158 64% 52%)" :
    score >= 70 ? "hsl(158 50% 55%)" :
    score >= 55 ? "hsl(38 92% 56%)" : "hsl(0 72% 60%)";

  return (
    <div className="relative w-44 h-44">
      <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90">
        <circle cx="90" cy="90" r={radius} fill="none" stroke="hsl(var(--elevated))" strokeWidth="10" />
        <motion.circle
          cx="90" cy="90" r={radius} fill="none"
          stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          style={{ filter: `drop-shadow(0 0 12px ${color}66)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="text-5xl font-medium num tracking-tight"
          style={{ color }}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          {score}
        </motion.span>
        <span className="text-2xs uppercase tracking-wider text-fg-subtle mt-0.5">{label ?? "Health score"}</span>
      </div>
    </div>
  );
}
