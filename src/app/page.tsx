import { prisma } from "@/lib/prisma";
import { summarize } from "@/lib/percentiles";
import { MarketingNav } from "@/components/marketing/nav";
import { HeroPreview } from "@/components/marketing/hero-preview";
import { CompanyStrip } from "@/components/marketing/company-strip";
import { LiveCounter } from "@/components/marketing/live-counter";
import { PurchasingPower } from "@/components/marketing/purchasing-power";
import { Reveal, Stagger, StaggerItem, Magnetic, AuroraBackground } from "@/components/ui/motion";
import { ArrowRight, BarChart3, GitCompare, Globe, Layers, LineChart, ShieldCheck, Sparkles, TableProperties, Target } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

async function getLandingData() {
  const [all, companies, levels] = await Promise.all([
    prisma.salaryEntry.findMany({ select: { totalComp: true } }),
    prisma.company.findMany({
      include: { salaries: { select: { totalComp: true } } },
    }),
    prisma.level.findMany({
      where: { rank: 5 },
      include: { salaries: { select: { totalComp: true } }, company: { select: { name: true } } },
    }),
  ]);

  const overall = summarize(all.map((s) => s.totalComp));

  const companyRows = companies
    .map((c) => ({
      slug: c.slug, name: c.name, logoColor: c.logoColor,
      p50: Math.round(summarize(c.salaries.map((s) => s.totalComp)).p50),
    }))
    .sort((a, b) => b.p50 - a.p50);

  const topCompany = companyRows[0];

  // Pick a representative L5 (senior) entry from a known company
  const senior = levels.find((l) => l.company.name === "Meta") ?? levels[0];
  const topLevel = {
    label: senior ? `${senior.company.name} ${senior.name}` : "Senior",
    p50: senior ? Math.round(summarize(senior.salaries.map((s) => s.totalComp)).p50) : 0,
  };

  return {
    totalEntries: all.length,
    companyCount: companies.length,
    median: Math.round(overall.p50),
    p90: Math.round(overall.p90),
    companyRows,
    topCompany,
    topLevel,
  };
}

export default async function Landing() {
  const data = await getLandingData();

  return (
    <div className="min-h-screen relative">
      <MarketingNav />

      <main className="relative">
        {/* ── Hero ────────────────────────────────────────────────────────── */}
        <section className="relative spotlight aurora">
          <AuroraBackground />
          <div className="absolute inset-0 bg-grid pointer-events-none opacity-50" />

          <div className="relative max-w-7xl mx-auto px-6 lg:px-8 pt-20 pb-24 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 self-start rounded-full border border-accent/30 bg-accent/[0.06] px-3 py-1 float-in">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 glow-pulse" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
                </span>
                <span className="text-xs text-accent font-medium tracking-wide">Live · {data.totalEntries.toLocaleString()} verified entries</span>
              </div>

              <h1 className="t-display max-w-2xl float-in" style={{ animationDelay: "0.05s" }}>
                Compensation intelligence,{" "}
                <span className="text-gradient">
                  not a salary listing.
                </span>
              </h1>

              <p className="t-body max-w-xl text-fg-muted float-in" style={{ animationDelay: "0.12s" }}>
                Understand your market value, compare offers structurally, map levels across companies, and project your career trajectory — all on top of normalized, verified compensation data.
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-2 float-in" style={{ animationDelay: "0.18s" }}>
                <Magnetic className="inline-flex">
                  <Link
                    href="/dashboard"
                    className="inline-flex h-12 px-6 items-center gap-2 rounded-xl bg-accent text-canvas text-sm font-semibold glow-accent hover:bg-accent/90 transition-all active:scale-[0.98]"
                  >
                    Open the dashboard <ArrowRight className="w-4 h-4" />
                  </Link>
                </Magnetic>
                <Link
                  href="/compare"
                  className="inline-flex h-12 px-6 items-center gap-2 rounded-xl border border-border text-sm font-semibold text-fg hover:bg-elevated hover:border-hairline transition-colors"
                >
                  <GitCompare className="w-4 h-4" /> Compare two offers
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-1 text-xs text-fg-subtle float-in" style={{ animationDelay: "0.24s" }}>
                <span className="inline-flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-accent" /> Verified & normalized</span>
                <span className="inline-flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-accent" /> 9 currencies · cost-adjusted</span>
                <span className="inline-flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-accent" /> AI structural analysis</span>
              </div>

              <div className="grid grid-cols-3 gap-6 mt-8 pt-8 hairline-t max-w-md float-in" style={{ animationDelay: "0.3s" }}>
                <div>
                  <div className="t-eyebrow">Median TC</div>
                  <div className="t-metric text-2xl mt-1.5 text-accent">
                    <LiveCounter target={data.median} />
                  </div>
                </div>
                <div>
                  <div className="t-eyebrow">Top decile</div>
                  <div className="t-metric text-2xl mt-1.5">
                    <LiveCounter target={data.p90} />
                  </div>
                </div>
                <div>
                  <div className="t-eyebrow">Companies</div>
                  <div className="t-metric text-2xl mt-1.5">{data.companyCount}</div>
                </div>
              </div>
            </div>

            <div className="lg:pl-8">
              <HeroPreview
                median={data.median}
                p90={data.p90}
                topCompany={data.topCompany}
                topLevel={data.topLevel}
              />
            </div>
          </div>
        </section>

        {/* ── Trust strip ─────────────────────────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
          <Reveal>
            <div className="t-eyebrow text-center mb-5">Tracked companies · median total comp</div>
            <CompanyStrip companies={data.companyRows} />
          </Reveal>
        </section>

        {/* ── Purchasing power intelligence ───────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
          <Reveal>
            <PurchasingPower />
          </Reveal>
        </section>

        {/* ── Capabilities ────────────────────────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-6 lg:px-8 py-24">
          <Reveal className="max-w-2xl mx-auto text-center mb-14">
            <div className="t-eyebrow text-accent">What it does</div>
            <h2 className="t-h1 mt-3">Tools that turn salary data into decisions.</h2>
            <p className="t-body text-fg-muted mt-4">
              Six product surfaces — each one built around a question you actually have when you're negotiating, switching, or planning.
            </p>
          </Reveal>

          <Stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { href: "/explorer", icon: TableProperties, title: "Explorer", q: "What does X pay Y in Z?", desc: "Filter ~4,300 verified entries by company, role, level, location, and YOE. Server-side, instant." },
              { href: "/companies", icon: BarChart3, title: "Company intelligence", q: "What's the ladder look like?", desc: "Per-company dashboards: percentile bands, comp mix, location heatmap, role distribution, trends." },
              { href: "/levels", icon: Layers, title: "Level equivalency", q: "What is my level elsewhere?", desc: "Cross-company mapping calibrated by canonical industry rank. Google L4 ↔ Meta E4 ↔ Amazon SDE II." },
              { href: "/compare", icon: GitCompare, title: "Offer comparison", q: "Which offer is better?", desc: "Side-by-side decomposition with winner indicators, gap percentages, and a structural AI summary." },
              { href: "/simulator", icon: LineChart, title: "Career simulator", q: "Where will I be in 5 years?", desc: "Project trajectories under three growth scenarios — staying, switching, or accelerating." },
              { href: "/health-score", icon: Target, title: "Health score", q: "Am I being underpaid?", desc: "A 0-100 score built from market position, level alignment, location, and comp mix. With negotiation targets." },
            ].map((c) => {
              const Icon = c.icon;
              return (
                <StaggerItem key={c.href}>
                  <Link href={c.href} className="group block h-full rounded-2xl border border-border bg-panel/50 p-6 hover:border-accent/40 hover:bg-panel transition-all duration-300 lift gradient-border">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-lg bg-elevated border border-border flex items-center justify-center group-hover:bg-accent/10 group-hover:border-accent/30 transition-colors">
                        <Icon className="w-5 h-5 text-fg-muted group-hover:text-accent transition-colors" />
                      </div>
                      <ArrowRight className="w-4 h-4 text-fg-subtle opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                    </div>
                    <div className="text-xs text-accent font-medium mb-1">{c.q}</div>
                    <div className="t-h3">{c.title}</div>
                    <p className="t-body-sm text-fg-muted mt-2">{c.desc}</p>
                  </Link>
                </StaggerItem>
              );
            })}
          </Stagger>
        </section>

        {/* ── Why CompIQ ──────────────────────────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <Reveal>
              <div className="t-eyebrow text-accent">Why CompIQ</div>
              <h2 className="t-h1 mt-3 max-w-xl">
                Salary listings give you numbers. We give you decisions.
              </h2>
              <p className="t-body text-fg-muted mt-5 max-w-xl">
                Levels.fyi-style sites are great spreadsheets. CompIQ layers an intelligence engine on top — percentile bands, level mapping, scoring models, trajectory projection, and a structural AI analyst — so the data becomes answers.
              </p>
            </Reveal>

            <Stagger className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: "Normalized data", desc: "Companies, levels, and locations are canonicalized — Facebook=Meta, Bengaluru=Bangalore — so percentile math actually works." },
                { title: "Proprietary scoring", desc: "A 4-factor health score (market position, level alignment, location, mix) with explanations and negotiation targets." },
                { title: "Cross-company calibration", desc: "Levels mapped by canonical industry rank instead of guessing — L4 ≠ E4 ≠ SDE II by name, but by rank they line up." },
                { title: "AI structural analysis", desc: "Templated insight engine that calls out where two packages structurally differ — not generic ChatGPT summaries." },
              ].map((f) => (
                <StaggerItem key={f.title}>
                  <div className="h-full rounded-xl border border-border bg-elevated/40 p-5 lift hover:border-hairline transition-colors">
                    <div className="t-h3 text-sm">{f.title}</div>
                    <p className="t-body-sm text-fg-muted mt-2">{f.desc}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* ── Final CTA ───────────────────────────────────────────────────── */}
        <section className="max-w-5xl mx-auto px-6 lg:px-8 py-24">
          <Reveal>
            <div className="rounded-3xl border border-border mesh aurora p-12 lg:p-16 text-center relative overflow-hidden elev-3">
              <div className="absolute inset-0 bg-grid opacity-40 pointer-events-none" />
              <div className="relative">
                <h2 className="t-h1">Stop guessing your worth.</h2>
                <p className="t-body text-fg-muted mt-4 max-w-xl mx-auto">
                  Open the dashboard and check where your offer lands in 30 seconds — including the gap to market median and a suggested negotiation range.
                </p>
                <Magnetic className="inline-flex mt-8">
                  <Link
                    href="/dashboard"
                    className="inline-flex h-12 px-6 items-center gap-2 rounded-xl bg-accent text-canvas text-sm font-semibold glow-accent hover:bg-accent/90 transition-all active:scale-[0.98]"
                  >
                    Open the dashboard <ArrowRight className="w-4 h-4" />
                  </Link>
                </Magnetic>
              </div>
            </div>
          </Reveal>
        </section>

        <footer className="hairline-t">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 flex items-center justify-between text-xs text-fg-subtle">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded bg-gradient-to-br from-accent to-secondary" />
              CompIQ · Compensation intelligence
            </div>
            <div>{new Date().getFullYear()}</div>
          </div>
        </footer>
      </main>
    </div>
  );
}
