"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Sparkles, MapPin } from "lucide-react";
import {
  CITIES,
  getCity,
  equivalentComp,
  purchasingPowerInsight,
  purchasingPowerDelta,
} from "@/lib/cost-of-living";
import { fmtCompact } from "@/lib/currency";

const BASE_ID = "sf";
const TARGET_IDS = ["bangalore", "hyderabad", "gurgaon", "london", "singapore", "dubai"];
const PRESETS = [150_000, 220_000, 320_000, 500_000];

/**
 * Interactive purchasing-power explorer. Pick a base package in SF and see
 * what it's "worth" in other hubs — shown in each city's own currency, with a
 * cost-of-living-adjusted equivalent and an AI-style insight.
 */
export function PurchasingPower() {
  const [base, setBase] = useState(220_000);
  const [focusId, setFocusId] = useState("bangalore");

  const baseCity = getCity(BASE_ID);
  const insight = useMemo(() => purchasingPowerInsight(BASE_ID, focusId), [focusId]);

  return (
    <div className="rounded-3xl border border-border bg-panel/60 backdrop-blur-sm overflow-hidden noise elev-2">
      <div className="relative mesh px-6 sm:px-8 py-7 border-b border-border">
        <div className="t-eyebrow text-accent">Purchasing power intelligence</div>
        <h3 className="t-h2 mt-2">What is your offer actually worth, globally?</h3>
        <p className="t-body-sm text-fg-muted mt-2 max-w-xl">
          The same nominal package buys radically different lives across cities. We cost-adjust comp
          by local cost-of-living so you compare like for like.
        </p>

        <div className="flex flex-wrap items-center gap-2 mt-5">
          <span className="text-xs text-fg-subtle mr-1">
            {baseCity.flag} {baseCity.name} base
          </span>
          {PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => setBase(p)}
              className={`h-8 px-3 rounded-lg text-sm num font-medium transition-colors border ${
                base === p
                  ? "bg-accent text-canvas border-accent"
                  : "border-border text-fg-muted hover:bg-elevated hover:text-fg"
              }`}
            >
              {fmtCompact(p, "USD")}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 sm:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TARGET_IDS.map((id, i) => {
            const city = getCity(id);
            const equiv = equivalentComp(base, BASE_ID, id);
            const delta = purchasingPowerDelta(BASE_ID, id);
            const focused = focusId === id;
            return (
              <motion.button
                key={id}
                onMouseEnter={() => setFocusId(id)}
                onFocus={() => setFocusId(id)}
                onClick={() => setFocusId(id)}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className={`text-left rounded-2xl border p-4 transition-all lift ${
                  focused
                    ? "border-accent/50 bg-accent/[0.06]"
                    : "border-border bg-elevated/40 hover:border-hairline"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium flex items-center gap-1.5">
                    <span className="text-base leading-none">{city.flag}</span> {city.name}
                  </span>
                  <span
                    className={`text-2xs num font-semibold px-1.5 py-0.5 rounded ${
                      delta > 0 ? "text-success bg-success/10" : "text-danger bg-danger/10"
                    }`}
                  >
                    {delta > 0 ? "+" : ""}
                    {delta}%
                  </span>
                </div>
                <div className="t-metric text-2xl mt-3">{fmtCompact(equiv, city.currency)}</div>
                <div className="text-2xs text-fg-subtle mt-1">
                  equivalent lifestyle to {fmtCompact(base, "USD")}
                </div>
              </motion.button>
            );
          })}
        </div>

        <motion.div
          key={focusId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-5 flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/[0.06] px-4 py-3"
        >
          <div className="w-7 h-7 rounded-lg bg-accent/15 border border-accent/30 flex items-center justify-center shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
          </div>
          <p className="text-sm text-fg-muted leading-snug self-center">
            <MapPin className="inline w-3.5 h-3.5 text-accent mr-1 -mt-0.5" />
            {insight}
          </p>
        </motion.div>
      </div>
    </div>
  );
}
