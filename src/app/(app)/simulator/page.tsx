"use client";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrajectoryChart } from "@/components/simulator/trajectory-chart";
import { ScenarioCards } from "@/components/simulator/scenario-cards";
import { AICard, InsightStream } from "@/components/ai/ai-kit";
import { SaveButton } from "@/components/saved/save-button";
import { useSaved, useSavedHydrated } from "@/store/saved";
import { useMoney } from "@/lib/use-money";
import type { ScenarioResult } from "@/lib/simulator";
import { ArrowRight, LineChart } from "lucide-react";
import { useEffect, useState } from "react";

interface Options {
  companies: { slug: string; name: string }[];
  roles: { slug: string; name: string }[];
  locations: { slug: string; city: string }[];
  levelNames: string[];
}

const DEFAULT = {
  company: "google",
  role: "swe",
  level: "L4",
  location: "sf-bay",
  yoe: 4,
  currentTotal: 380000,
};

export default function SimulatorPage() {
  const [options, setOptions] = useState<Options | null>(null);
  const [form, setForm] = useState(DEFAULT);
  const [scenarios, setScenarios] = useState<ScenarioResult[] | null>(null);
  const [startTotal, setStartTotal] = useState(DEFAULT.currentTotal);
  const [loading, setLoading] = useState(false);
  const m = useMoney();

  useEffect(() => {
    fetch("/api/filter-options").then((r) => r.json()).then(setOptions);
  }, []);

  // Restore a saved simulation from URL params (set by the dashboard workspace).
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("company")) {
      setForm((f) => ({
        ...f,
        company: p.get("company") ?? f.company,
        role: p.get("role") ?? f.role,
        level: p.get("level") ?? f.level,
        location: p.get("location") ?? f.location,
        yoe: p.get("yoe") ? Number(p.get("yoe")) : f.yoe,
        currentTotal: p.get("total") ? Number(p.get("total")) : f.currentTotal,
      }));
    }
  }, []);

  const run = async () => {
    setLoading(true);
    const res = await fetch("/api/simulate", {
      method: "POST",
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const data = await res.json();
      setScenarios(data.scenarios);
      setStartTotal(data.startTotal);
    }
    setLoading(false);
  };

  useEffect(() => { run(); /* on mount */ /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const update = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm({ ...form, [k]: v });

  const hydrated = useSavedHydrated();
  const simId = `${form.company}|${form.level}|${form.location}|${form.yoe}`;
  const isSaved = useSaved((s) => s.simulations.some((x) => x.id === simId));
  const addSimulation = useSaved((s) => s.addSimulation);
  const removeSimulation = useSaved((s) => s.removeSimulation);
  const saveSimulation = () => {
    if (isSaved) { removeSimulation(simId); return; }
    addSimulation({ form, label: `${form.company} ${form.level} · ${form.yoe}y` });
  };

  return (
    <>
      <PageHeader
        eyebrow="Career simulator"
        title="Where will you be in 5 or 10 years?"
        description="Project compensation forward under three career strategies — stay-and-climb, strategic switching, and top-performer pacing — calibrated to real ladder data."
        actions={
          <SaveButton
            saved={hydrated && isSaved}
            onClick={saveSimulation}
            idleLabel="Save simulation"
            savedLabel="Saved"
          />
        }
      />

      <div className="px-4 sm:px-8 pb-12 grid grid-cols-12 gap-5">
        {/* Input panel */}
        <Card className="col-span-12 lg:col-span-4">
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <LineChart className="w-4 h-4 text-accent" /> Your starting point
              </CardTitle>
              <CardDescription>Where you are today.</CardDescription>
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
                Level
                <Select value={form.level} onChange={(e) => update("level", e.target.value)}>
                  {options?.levelNames.map((n) => <option key={n} value={n}>{n}</option>)}
                </Select>
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-fg-muted">
                Role
                <Select value={form.role} onChange={(e) => update("role", e.target.value)}>
                  {options?.roles.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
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
              <label className="flex flex-col gap-1.5 text-sm text-fg-muted col-span-2">
                Current total compensation (USD)
                <Input
                  type="number" value={form.currentTotal}
                  onChange={(e) => update("currentTotal", Number(e.target.value))}
                />
              </label>
            </div>
            <Button variant="primary" size="lg" onClick={run} disabled={loading} className="mt-2">
              {loading ? "Projecting…" : "Project trajectory"} <ArrowRight className="w-4 h-4" />
            </Button>
          </CardBody>
        </Card>

        {/* Trajectory chart */}
        <Card className="col-span-12 lg:col-span-8">
          <CardHeader>
            <div>
              <CardTitle>10-year compensation trajectory</CardTitle>
              <CardDescription>Three scenarios with promotion events marked as dots.</CardDescription>
            </div>
            {scenarios && (
              <Badge tone="accent">Starting at {m.compact(startTotal)}</Badge>
            )}
          </CardHeader>
          <CardBody>
            {!scenarios ? (
              <div className="h-80 skeleton rounded-xl" />
            ) : (
              <TrajectoryChart scenarios={scenarios} />
            )}
          </CardBody>
        </Card>

        {/* Scenario cards */}
        {scenarios && (
          <div className="col-span-12">
            <ScenarioCards scenarios={scenarios} startTotal={startTotal} />
          </div>
        )}

        {/* AI insight */}
        {scenarios && (() => {
          const stay = scenarios.find((s) => s.id === "stay");
          const switchS = scenarios.find((s) => s.id === "switch");
          const accel = scenarios.find((s) => s.id === "accelerate");
          if (!stay || !switchS || !accel) return null;
          const swGap = ((switchS.tenYear - stay.tenYear) / stay.tenYear) * 100;
          const acGap = ((accel.tenYear - stay.tenYear) / stay.tenYear) * 100;
          return (
            <AICard title="Trajectory analyst" subtitle="What the three paths imply over 10 years" className="col-span-12">
              <InsightStream
                insights={[
                  `Strategic switching ends ${swGap >= 0 ? "+" : ""}${swGap.toFixed(0)}% above staying after 10 years — each external move resets your band to market rather than relying on in-band raises.`,
                  `The top-performer path adds ${acGap >= 0 ? "+" : ""}${acGap.toFixed(0)}% over staying, driven by faster promotion cadence and larger equity refreshes.`,
                  `Compounding is the real lever: every promotion lifts the base that subsequent in-band growth applies to, so early acceleration matters more than late.`,
                ]}
              />
            </AICard>
          );
        })()}
      </div>
    </>
  );
}
