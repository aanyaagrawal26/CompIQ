"use client";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScoreRing } from "@/components/health/score-ring";
import { FactorBreakdown, type Factor } from "@/components/health/factor-breakdown";
import { AICard, NegotiationCoach, ReadinessGauge, GrowthPredictor } from "@/components/ai/ai-kit";
import { negotiationPlaybook, promotionReadiness, careerGrowth, type CoachInput } from "@/lib/ai-coach";
import { useMoney } from "@/lib/use-money";
import { Sparkles, ArrowRight, MessageSquareQuote, TrendingUp, Target } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface Options {
  companies: { slug: string; name: string }[];
  roles: { slug: string; name: string }[];
  locations: { slug: string; city: string }[];
  levelNames: string[];
}

interface ScoreResult {
  score: number;
  factors: Factor[];
  headline: string;
  percentile: number;
  offerTotal: number;
  levelYoeMin: number;
  levelYoeMax: number;
  marketSummary: { n: number; p25: number; p50: number; p75: number; p90: number };
  suggestedTarget: { low: number; high: number };
}

const DEFAULT = {
  company: "google", role: "swe", level: "L5", location: "sf-bay",
  yoe: 6, base: 230000, bonus: 35000, equity: 140000, signOn: 50000,
};

export default function HealthScorePage() {
  const [options, setOptions] = useState<Options | null>(null);
  const [form, setForm] = useState(DEFAULT);
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [loading, setLoading] = useState(false);
  const m = useMoney();

  useEffect(() => {
    fetch("/api/filter-options").then((r) => r.json()).then(setOptions);
  }, []);

  const submit = async () => {
    setLoading(true);
    const res = await fetch("/api/health-score", { method: "POST", body: JSON.stringify(form) });
    if (res.ok) setResult(await res.json());
    setLoading(false);
  };

  useEffect(() => { submit(); /* eslint-disable-next-line */ }, []);

  const update = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm({ ...form, [k]: v });

  const coach = useMemo<CoachInput | null>(() => {
    if (!result) return null;
    return {
      offerTotal: result.offerTotal,
      base: form.base,
      bonus: form.bonus,
      equity: form.equity,
      yoe: form.yoe,
      levelYoeMin: result.levelYoeMin,
      levelYoeMax: result.levelYoeMax,
      marketP50: result.marketSummary.p50,
      marketP75: result.marketSummary.p75,
      marketP90: result.marketSummary.p90,
      percentile: result.percentile,
      score: result.score,
      targetLow: result.suggestedTarget.low,
      targetHigh: result.suggestedTarget.high,
    };
  }, [result, form]);

  return (
    <>
      <PageHeader
        eyebrow="Health score"
        title="Compensation health score"
        description="A proprietary 0-100 score that combines market position, level alignment, location calibration, and compensation mix — with a negotiation target range."
      />

      <div className="px-4 sm:px-8 pb-12 grid grid-cols-12 gap-5">
        {/* Input form */}
        <Card className="col-span-12 lg:col-span-4">
          <CardHeader>
            <div>
              <CardTitle>Your offer</CardTitle>
              <CardDescription>Enter offer details to score it against market.</CardDescription>
            </div>
          </CardHeader>
          <CardBody className="flex flex-col gap-3.5">
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5 text-sm text-fg-muted">
                Company
                <Select value={form.company} onChange={(e) => update("company", e.target.value)}>
                  {options?.companies.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </Select>
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-fg-muted">
                Role
                <Select value={form.role} onChange={(e) => update("role", e.target.value)}>
                  {options?.roles.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
                </Select>
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-fg-muted">
                Level
                <Select value={form.level} onChange={(e) => update("level", e.target.value)}>
                  {options?.levelNames.map((n) => <option key={n} value={n}>{n}</option>)}
                </Select>
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-fg-muted">
                Location
                <Select value={form.location} onChange={(e) => update("location", e.target.value)}>
                  {options?.locations.map((l) => <option key={l.slug} value={l.slug}>{l.city}</option>)}
                </Select>
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-fg-muted col-span-2">
                Years of experience
                <Input type="number" value={form.yoe} onChange={(e) => update("yoe", Number(e.target.value))} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-fg-muted">
                Base (USD)
                <Input type="number" value={form.base} onChange={(e) => update("base", Number(e.target.value))} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-fg-muted">
                Bonus (USD)
                <Input type="number" value={form.bonus} onChange={(e) => update("bonus", Number(e.target.value))} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-fg-muted">
                Equity / yr (USD)
                <Input type="number" value={form.equity} onChange={(e) => update("equity", Number(e.target.value))} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-fg-muted">
                Sign-on (USD)
                <Input type="number" value={form.signOn} onChange={(e) => update("signOn", Number(e.target.value))} />
              </label>
            </div>
            <Button variant="primary" size="lg" onClick={submit} disabled={loading} className="mt-2">
              {loading ? "Scoring…" : "Score this offer"} <ArrowRight className="w-4 h-4" />
            </Button>
          </CardBody>
        </Card>

        {/* Loading skeleton (first run) */}
        {!result && loading && (
          <>
            <Card className="col-span-12 lg:col-span-4 h-64 skeleton" />
            <Card className="col-span-12 lg:col-span-4 h-64 skeleton" />
          </>
        )}

        {/* Score result */}
        {result && (
          <>
            <Card className="col-span-12 lg:col-span-4">
              <CardBody className="flex flex-col items-center gap-3 pt-8">
                <ScoreRing score={result.score} />
                <div className="text-base text-fg-muted">{result.headline}</div>
                <Badge tone={result.percentile >= 75 ? "accent" : result.percentile >= 50 ? "secondary" : "warn"}>
                  {result.percentile}th percentile
                </Badge>
              </CardBody>
            </Card>

            <Card className="col-span-12 lg:col-span-4">
              <CardHeader><CardTitle>Factor breakdown</CardTitle></CardHeader>
              <CardBody><FactorBreakdown factors={result.factors} /></CardBody>
            </Card>

            {/* Negotiation insight */}
            <Card className="col-span-12 px-6 py-5 border-accent/20 bg-accent/[0.03]">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-accent" />
                </div>
                <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div>
                    <div className="t-eyebrow">Your offer</div>
                    <div className="t-metric text-2xl mt-1.5">{m.full(result.offerTotal)}</div>
                  </div>
                  <div>
                    <div className="t-eyebrow">Market median</div>
                    <div className="t-metric text-2xl mt-1.5">{m.full(result.marketSummary.p50)}</div>
                    <div className="text-xs text-fg-subtle mt-0.5">n={result.marketSummary.n}</div>
                  </div>
                  <div>
                    <div className="t-eyebrow">Market P75</div>
                    <div className="t-metric text-2xl mt-1.5">{m.full(result.marketSummary.p75)}</div>
                  </div>
                  <div>
                    <div className="t-eyebrow">Suggested target</div>
                    <div className="t-metric text-2xl mt-1.5 text-accent">
                      {m.compact(result.suggestedTarget.low)} — {m.compact(result.suggestedTarget.high)}
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* ── AI coaching suite ─────────────────────────────────────── */}
            {coach && (
              <>
                <AICard
                  title="Negotiation coach"
                  subtitle="Talking points tuned to your gap analysis"
                  icon={MessageSquareQuote}
                  className="col-span-12 lg:col-span-7"
                >
                  <NegotiationCoach tips={negotiationPlaybook(coach, m.currency)} />
                </AICard>

                <div className="col-span-12 lg:col-span-5 flex flex-col gap-5">
                  <AICard title="Promotion readiness" subtitle="Likelihood you're ready for the next level" icon={Target}>
                    <ReadinessGauge result={promotionReadiness(coach)} />
                  </AICard>
                  <AICard title="Career growth predictor" subtitle="Projected trajectory from this offer" icon={TrendingUp}>
                    <GrowthPredictor result={careerGrowth(coach.offerTotal, coach.percentile, m.currency)} format={(n) => m.compact(n)} />
                  </AICard>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
