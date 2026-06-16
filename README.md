# CompIQ — Compensation Intelligence Platform

A production-quality vertical slice of a Levels.fyi-style platform built with a
modern, design-forward SaaS feel. Not a salary listing site — a tool for
turning compensation data into decisions.

## What's in the box

Six hero surfaces, all wired end-to-end against a real Postgres database:

| Surface | Path | What it does |
|---|---|---|
| **Overview dashboard** | `/` | Market-wide stats, top-paying companies, AI analyst summary |
| **Salary Explorer** | `/explorer` | Server-side filtered, sortable, infinite-scrolling table over ~6k+ entries with CSV export |
| **Company Intelligence** | `/companies`, `/companies/[slug]` | Per-company dashboards with percentile ladder, comp mix donut, top locations, role distribution, trend chart |
| **Level Equivalency** | `/levels` | Cross-company level matrix (L4 ↔ E4 ↔ SDE II) with search-as-you-type highlighting |
| **Offer Comparison Arena** | `/compare` | Side-by-side comparison with winner indicators, component gap bars, market percentile band, AI-generated diff |
| **Compensation Health Score** | `/health-score` | Proprietary 0-100 score from market position, level alignment, location calibration, comp mix — with negotiation target |

## Stack

- **Next.js 15** (App Router) + TypeScript
- **PostgreSQL** + **Prisma**
- **Tailwind CSS** with a custom token system (shadcn-style components built in)
- **Framer Motion** for tasteful micro-interactions
- **Recharts** for charts
- **Lucide** for iconography
- Inter + JetBrains Mono via Google Fonts

NestJS, Redis, and Docker were intentionally deferred — Next.js route handlers
serve the API, and Prisma's connection pool is sufficient for the load this
slice targets. Each can be added without restructuring the codebase.

## Run it

```bash
# 1. Install deps
npm install

# 2. Start a Postgres (any way you like). For example:
docker run --name compiq-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16

# 3. Configure env
cp .env.example .env

# 4. Migrate + seed (~6k entries across 7 companies)
npm run db:setup

# 5. Dev server
npm run dev
```

Open http://localhost:3000.

## Architecture notes

### Data model

```
Company  ─┬─ Level (rank: canonical 3-8)  ──┬─ LevelMapping (cross-company)
          ├─ SalaryEntry  ────────────────  Role
                          └────────────── Location (with costIndex)
```

- `Level.rank` is the canonical industry ladder (junior=3 → senior principal=8).
  Cross-company equivalence is computed by matching rank, not name. This is what
  lets us claim "Google L4 ≈ Meta E4 ≈ Amazon SDE II."
- `Company.rawNames[]` stores aliases so the **normalization service**
  (`src/lib/normalize.ts`) can fold "Facebook", "Meta", "Meta Platforms" into one entity.
- `SalaryEntry.totalComp` is denormalized at write time so percentile queries
  don't need to recompute it on every read. Indexes on `(companyId, levelId)`,
  `locationId`, and `totalComp` cover the hot filter paths.

### Compensation engine

Every salary is decomposed into Base / Bonus / Equity / Sign-on. Total comp
treats sign-on as amortized over 4 years — adjustable in `prisma/seed.ts` and
`src/lib/health-score.ts`. Currency is per-entry (USD by default); `src/lib/fmt.ts`
formats INR with Lakh/Crore for the India market.

### Health Score (`src/lib/health-score.ts`)

Weighted 0-100 composite:

| Factor | Weight | What it measures |
|---|---|---|
| Market position | 40% | Where the offer sits in the p25/p50/p75/p90 band of comparable roles |
| Level alignment | 20% | Whether your YOE matches the level's typical band |
| Location adjustment | 20% | Whether base salary tracks cost of living |
| Compensation mix | 20% | Whether base/equity/bonus split is structurally healthy |

Returns the score, factor breakdown with per-factor explanation, percentile,
and a suggested negotiation target range.

### AI analyst (`src/lib/insights.ts`)

Deterministic templated generator. Same call signature an LLM would have — swap
in an Anthropic / OpenAI call later without touching the call sites.

## What's intentionally not in this slice

Anyone telling you they shipped a full compensation platform in a weekend is
lying. Deferred, with the architecture ready for each:

- **Authentication** — schema has `User` + roles. Wire NextAuth or Clerk into `/api/*`.
- **Admin moderation queue** — `SalaryEntry.verifiedAt` is the hook.
- **NestJS extraction** — when the API surface grows past ~30 endpoints.
- **Redis caching** — wrap the expensive aggregation queries in `unstable_cache` first; reach for Redis when that's not enough.
- **Career Growth Simulator** — needs a trajectory model. The compensation ladder data is already in place.
- **Interactive global compensation map** — `Location.countryCode` is ready; needs a TopoJSON map layer.

## Project tour

```
src/
├── app/                  # Next.js App Router pages + API routes
│   ├── api/              # salaries, companies, levels, compare, health-score, filter-options
│   └── (six hero pages)
├── components/
│   ├── ui/               # Card, Button, Badge, Input, Stat, Logo — shadcn-style
│   ├── layout/           # Sidebar, Topbar, PageHeader
│   ├── explorer/         # FiltersPanel, SalaryTable
│   ├── company/          # Ladder, BreakdownChart, TrendChart, LocationHeatmap
│   ├── compare/          # SelectionForm, ComparisonView
│   └── health/           # ScoreRing, FactorBreakdown
└── lib/
    ├── prisma.ts         # singleton client
    ├── percentiles.ts    # p25/p50/p75/p90 + summary
    ├── health-score.ts   # scoring engine
    ├── insights.ts       # AI analyst (templated, swappable)
    ├── normalize.ts      # company name normalization
    └── fmt.ts            # currency-aware formatters
```
