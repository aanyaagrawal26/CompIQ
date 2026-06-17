"use client";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CompanyMark } from "@/components/ui/logo";
import { useSaved, useSavedHydrated } from "@/store/saved";
import { useMoney } from "@/lib/use-money";
import { Bookmark, Building2, GitCompare, LineChart, X, ArrowRight } from "lucide-react";

/** Personalized workspace — the user's saved companies, comparisons, and sims. */
export function SavedWorkspace() {
  const hydrated = useSavedHydrated();
  const companies = useSaved((s) => s.companies);
  const comparisons = useSaved((s) => s.comparisons);
  const simulations = useSaved((s) => s.simulations);
  const removeComparison = useSaved((s) => s.removeComparison);
  const removeSimulation = useSaved((s) => s.removeSimulation);
  const toggleCompany = useSaved((s) => s.toggleCompany);
  const m = useMoney();

  const empty = hydrated && !companies.length && !comparisons.length && !simulations.length;

  return (
    <Card className="col-span-12">
      <CardHeader>
        <div>
          <CardTitle className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-accent" /> Your workspace
          </CardTitle>
          <CardDescription>Saved companies, comparisons, and simulations — synced to this browser.</CardDescription>
        </div>
      </CardHeader>
      <CardBody>
        {!hydrated ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => <div key={i} className="h-28 skeleton rounded-xl" />)}
          </div>
        ) : empty ? (
          <EmptyWorkspace />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Companies */}
            <WorkspaceColumn icon={Building2} title="Companies" count={companies.length} cta={{ href: "/companies", label: "Browse" }}>
              <AnimatePresence initial={false}>
                {companies.map((c) => (
                  <Row key={c.slug} onRemove={() => toggleCompany({ slug: c.slug, name: c.name, logoColor: c.logoColor, p50: c.p50 })}>
                    <Link href={`/companies/${c.slug}`} className="flex items-center gap-2.5 min-w-0 flex-1">
                      <CompanyMark name={c.name} color={c.logoColor} size={22} />
                      <span className="text-sm font-medium truncate">{c.name}</span>
                      {c.p50 != null && <span className="num text-xs text-fg-subtle ml-auto">{m.compact(c.p50)}</span>}
                    </Link>
                  </Row>
                ))}
              </AnimatePresence>
            </WorkspaceColumn>

            {/* Comparisons */}
            <WorkspaceColumn icon={GitCompare} title="Comparisons" count={comparisons.length} cta={{ href: "/compare", label: "New" }}>
              <AnimatePresence initial={false}>
                {comparisons.map((c) => (
                  <Row key={c.id} onRemove={() => removeComparison(c.id)}>
                    <Link
                      href={`/compare?ac=${c.a.company}&al=${encodeURIComponent(c.a.level)}&alo=${c.a.location}&bc=${c.b.company}&bl=${encodeURIComponent(c.b.level)}&blo=${c.b.location}`}
                      className="text-sm truncate flex-1"
                    >
                      {c.label}
                    </Link>
                  </Row>
                ))}
              </AnimatePresence>
            </WorkspaceColumn>

            {/* Simulations */}
            <WorkspaceColumn icon={LineChart} title="Simulations" count={simulations.length} cta={{ href: "/simulator", label: "New" }}>
              <AnimatePresence initial={false}>
                {simulations.map((s) => (
                  <Row key={s.id} onRemove={() => removeSimulation(s.id)}>
                    <Link
                      href={`/simulator?company=${s.form.company}&role=${s.form.role}&level=${encodeURIComponent(s.form.level)}&location=${s.form.location}&yoe=${s.form.yoe}&total=${s.form.currentTotal}`}
                      className="text-sm truncate flex-1 capitalize"
                    >
                      {s.label}
                    </Link>
                  </Row>
                ))}
              </AnimatePresence>
            </WorkspaceColumn>
          </div>
        )}
      </CardBody>
    </Card>
  );
}

function WorkspaceColumn({
  icon: Icon, title, count, cta, children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  count: number;
  cta: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-elevated/30 p-3.5 flex flex-col">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2 t-eyebrow">
          <Icon className="w-3.5 h-3.5 text-fg-subtle" /> {title}
          <span className="num text-fg-subtle">({count})</span>
        </div>
        <Link href={cta.href} className="text-xs text-accent hover:underline">{cta.label}</Link>
      </div>
      <div className="flex flex-col gap-1.5 min-h-[3rem]">
        {count === 0 ? (
          <div className="text-xs text-fg-subtle py-3 text-center">Nothing saved yet.</div>
        ) : children}
      </div>
    </div>
  );
}

function Row({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2 }}
      className="group flex items-center gap-2 rounded-lg px-2.5 py-2 hover:bg-elevated/60 transition-colors text-fg-muted hover:text-fg"
    >
      {children}
      <button
        onClick={onRemove}
        aria-label="Remove"
        className="opacity-0 group-hover:opacity-100 transition-opacity text-fg-subtle hover:text-danger shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
}

function EmptyWorkspace() {
  return (
    <div className="flex flex-col items-center text-center py-8 gap-3">
      <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/30 flex items-center justify-center">
        <Bookmark className="w-6 h-6 text-accent" />
      </div>
      <div className="t-h3">Build your workspace</div>
      <p className="text-sm text-fg-muted max-w-md">
        Save companies, offer comparisons, and career simulations to pin them here — everything stays in your browser, no account needed.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
        {[
          { href: "/companies", label: "Save a company", icon: Building2 },
          { href: "/compare", label: "Compare offers", icon: GitCompare },
          { href: "/simulator", label: "Run a simulation", icon: LineChart },
        ].map((a) => {
          const Icon = a.icon;
          return (
            <Link key={a.href} href={a.href} className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-border bg-elevated/60 text-sm text-fg-muted hover:text-fg hover:border-accent/30 transition-colors">
              <Icon className="w-3.5 h-3.5" /> {a.label} <ArrowRight className="w-3 h-3" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
