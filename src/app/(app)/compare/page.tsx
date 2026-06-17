"use client";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SelectionForm, type Options, type Selection } from "@/components/compare/selection-form";
import { ComparisonView, type Side } from "@/components/compare/comparison-view";
import { SaveButton } from "@/components/saved/save-button";
import { useSaved, useSavedHydrated } from "@/store/saved";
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

  // Restore a saved comparison from URL params (set by the dashboard workspace).
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("ac") && p.get("bc")) {
      setA({ company: p.get("ac")!, level: p.get("al") ?? "", location: p.get("alo") ?? "" });
      setB({ company: p.get("bc")!, level: p.get("bl") ?? "", location: p.get("blo") ?? "" });
    }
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

  const hydrated = useSavedHydrated();
  const cmpId = `${a.company}|${a.level}|${a.location}__${b.company}|${b.level}|${b.location}`;
  const isSaved = useSaved((s) => s.comparisons.some((c) => c.id === cmpId));
  const addComparison = useSaved((s) => s.addComparison);
  const removeComparison = useSaved((s) => s.removeComparison);

  const saveComparison = () => {
    if (isSaved) { removeComparison(cmpId); return; }
    const label = result
      ? `${result.a.company} ${result.a.level} vs ${result.b.company} ${result.b.level}`
      : `${a.company} ${a.level} vs ${b.company} ${b.level}`;
    addComparison({ a, b, label });
  };

  return (
    <>
      <PageHeader
        eyebrow="Compare offers"
        title="Offer comparison arena"
        description="Stack two offers side-by-side. We compute the gap on every compensation component and call out the structural differences."
        actions={
          <SaveButton
            saved={hydrated && isSaved}
            onClick={saveComparison}
            idleLabel="Save comparison"
            savedLabel="Saved"
          />
        }
      />

      <div className="px-4 sm:px-8 pb-12 flex flex-col gap-6">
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

        {loading && (
          <div className="grid grid-cols-12 gap-5">
            <Card className="col-span-12 h-24 skeleton" />
            <Card className="col-span-12 h-28 skeleton" />
            <Card className="col-span-12 lg:col-span-8 h-80 skeleton" />
            <Card className="col-span-12 lg:col-span-4 h-80 skeleton" />
          </div>
        )}
        {!loading && err && (
          <Card className="px-6 py-16">
            <div className="flex flex-col items-center text-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-elevated border border-border flex items-center justify-center">
                <GitCompare className="w-6 h-6 text-fg-subtle" />
              </div>
              <div className="t-h3">No data for this combination</div>
              <p className="text-sm text-fg-muted max-w-sm">{err}</p>
            </div>
          </Card>
        )}
        {!loading && !err && result && <ComparisonView {...result} />}
      </div>
    </>
  );
}
