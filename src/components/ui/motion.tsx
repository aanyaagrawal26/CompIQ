"use client";

/**
 * Reusable Framer Motion primitives for CompIQ.
 *
 * These wrap the patterns we kept hand-rolling (scroll reveals, staggered
 * lists, magnetic buttons) so pages stay declarative and consistent. All of
 * them are progressive: with JS disabled / reduced-motion, content still
 * renders — nothing is gated behind animation completing.
 */

import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ── Reveal — fade + rise as the element scrolls into view ─────────────────── */
export function Reveal({
  children,
  delay = 0,
  y = 16,
  className,
  once = true,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  once?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "-80px" }}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/* ── Stagger — parent that cascades its <StaggerItem> children ─────────────── */
const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};
const staggerChild: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

export function Stagger({
  children,
  className,
  once = true,
}: {
  children: ReactNode;
  className?: string;
  once?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={staggerParent}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once, margin: "-60px" }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div className={className} variants={staggerChild}>
      {children}
    </motion.div>
  );
}

/* ── MagneticButton — cursor-following wrapper for primary CTAs ────────────── */
export function Magnetic({
  children,
  className,
  strength = 0.35,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 250, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 250, damping: 18, mass: 0.4 });

  function onMove(e: React.MouseEvent) {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  }
  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      style={{ x: sx, y: sy }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ── CountUp — spring-animated number that fires when scrolled into view ───── */
export function CountUp({
  to,
  format,
  className,
  duration = 1.6,
}: {
  to: number;
  format?: (n: number) => string;
  className?: string;
  duration?: number;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const v = useMotionValue(0);
  const sp = useSpring(v, { duration: duration * 1000, bounce: 0 });
  const text = useTransform(sp, (n) =>
    format ? format(n) : Math.round(n).toLocaleString(),
  );

  useEffect(() => {
    if (inView) v.set(to);
  }, [inView, to, v]);

  if (reduce) {
    return (
      <span ref={ref} className={className}>
        {format ? format(to) : Math.round(to).toLocaleString()}
      </span>
    );
  }
  return (
    <motion.span ref={ref} className={className}>
      {text}
    </motion.span>
  );
}

/* ── AuroraBackground — drop-in animated backdrop (uses .aurora CSS) ───────── */
export function AuroraBackground({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 aurora ${className ?? ""}`}
    />
  );
}
