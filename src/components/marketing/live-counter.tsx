"use client";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";
import { useMoney } from "@/lib/use-money";

export function LiveCounter({ target, mode = "compact" }: { target: number; mode?: "compact" | "raw" }) {
  const m = useMoney();
  const v = useMotionValue(0);
  const sp = useSpring(v, { duration: 1.4, bounce: 0 });
  const display = useTransform(sp, (latest) =>
    mode === "compact" ? m.compact(latest) : Math.round(latest).toLocaleString(),
  );

  useEffect(() => {
    v.set(target);
  }, [target, v]);

  return <motion.span>{display}</motion.span>;
}
