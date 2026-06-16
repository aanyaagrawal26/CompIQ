"use client";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SelectionForm, type Options, type Selection } from "@/components/compare/selection-form";
import { ComparisonView, type Side } from "@/components/compare/comparison-view";
import { GitCompare } from "lucide-react";
import { useEffect, useState } from "react";

const DEFAULT_A: Selection = { company: "google", level: "L4", location: "sf-bay" };
const DEFAULT_B: Selection = { company: "meta", level: "E4", location: "sf-bay" };

export default function ComparePage() {
  const [options, setOptions] = useState<Options | null>(null);
  const [a, setA] = useState<Selection>(DEFAULT_A);
  const [b, setB] = useState<Selection>(DEFAULT_B);
  const [result, setResult] = useState<{ a: Side; b: Side; insights: string[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/filter-options").then((r) => r.json()).then((d) => setOptions({
      companies: d.companies, levelNames: d.levelNames, locations: d.locations,
    }));
  }, []);

  const run = async (aSel: Selection, bSel: Selection) => {
    if (!aSel.company || !aSel.level || !aSel.location || !bSel.company || !bSel.level || !bSel.location) return;
    setLoading(true); setErr(null);
    const res = await fetch("/api/compare", { method: "POST", body: JSON.stringify({ a: aSel, b: bSel }) });
    if (res.ok) setResult(await res.json());
    else { setResult(null); setErr("No data for this combination — try a different level or location."); }
    setLoading(false);
  };

  useEffect(() => { run(a, b); }, [a, b]);

  return (
    <>
      <PageHeader
        eyebrow="Compare offers"
        title="Offer comparison arena"
        description="Stack two offers side-by-side. We compute the gap on every compensation component and call out the structural differences."
      />

      <div className="px-8 pb-12 flex flex-col gap-6">
        <Card className="px-6 py-5">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-6 items-center">
            <SelectionForm side="A" color="hsl(158 64% 52%)" value={a} options={options} onChange={setA} />
            <div className="flex flex-col items-center gap-2 text-fg-subtle">
              <div className="w-9 h-9 rounded-full border border-border flex items-center justify-center">
                <GitCompare className="w-4 h-4" />
              </div>
              <span className="text-2xs">vs.</span>
              <Button size="sm" variant="ghost" onClick={() => { setA(b); setB(a); }}>swap</Button>
            </div>
            <SelectionForm side="B" color="hsl(245 80% 72%)" value={b} options={options} onChange={setB} />
          </div>
        </Card>

        {loading && <Card className="px-6 py-12 text-center text-fg-subtle text-sm">Computing comparison…</Card>}
        {err && <Card className="px-6 py-12 text-center text-fg-subtle text-sm">{err}</Card>}
        {!loading && !err && result && <ComparisonView {...result} />}
      </div>
    </>
  );
}
