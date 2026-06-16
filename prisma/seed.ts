/**
 * CompIQ seed — generates realistic compensation data for 7 companies
 * across 5 ladder levels, 6 roles, and 7 locations using deterministic noise.
 */
import { PrismaClient, RoleFamily } from "@prisma/client";

const prisma = new PrismaClient();

// ─── Deterministic PRNG so seed output is stable ─────────────────────────────
function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20260611);
const jitter = (mid: number, pct: number) => Math.round(mid * (1 + (rng() * 2 - 1) * pct));
const pick = <T,>(arr: T[]) => arr[Math.floor(rng() * arr.length)];

// ─── Reference data ─────────────────────────────────────────────────────────
const companies = [
  { slug: "google", name: "Google", rawNames: ["Google LLC", "Google Inc.", "Google"], industry: "Internet", hqLocation: "Mountain View, CA", founded: 1998, employees: 182000, logoColor: "#4285F4", description: "Search, ads, cloud, and consumer software." },
  { slug: "meta", name: "Meta", rawNames: ["Facebook", "Meta", "Meta Platforms", "Meta Platforms, Inc."], industry: "Social", hqLocation: "Menlo Park, CA", founded: 2004, employees: 67000, logoColor: "#0866FF", description: "Family of apps, Reality Labs, ads platform." },
  { slug: "amazon", name: "Amazon", rawNames: ["Amazon.com", "Amazon", "Amazon Web Services"], industry: "E-commerce / Cloud", hqLocation: "Seattle, WA", founded: 1994, employees: 1540000, logoColor: "#FF9900", description: "Retail, AWS, devices, advertising." },
  { slug: "microsoft", name: "Microsoft", rawNames: ["Microsoft", "Microsoft Corp.", "MSFT"], industry: "Software", hqLocation: "Redmond, WA", founded: 1975, employees: 221000, logoColor: "#5E5E5E", description: "Azure, Windows, Office, gaming." },
  { slug: "uber", name: "Uber", rawNames: ["Uber", "Uber Technologies"], industry: "Mobility", hqLocation: "San Francisco, CA", founded: 2009, employees: 32000, logoColor: "#000000", description: "Rides, delivery, freight." },
  { slug: "airbnb", name: "Airbnb", rawNames: ["Airbnb", "Airbnb, Inc."], industry: "Travel", hqLocation: "San Francisco, CA", founded: 2008, employees: 6800, logoColor: "#FF5A5F", description: "Marketplace for stays and experiences." },
  { slug: "netflix", name: "Netflix", rawNames: ["Netflix", "Netflix, Inc."], industry: "Streaming", hqLocation: "Los Gatos, CA", founded: 1997, employees: 13000, logoColor: "#E50914", description: "Streaming entertainment." },
];

// Level ladders by canonical rank (3=junior, 4=mid, 5=senior, 6=staff, 7=principal, 8=sr-principal)
const ladders: Record<string, { name: string; rank: number; yoeMin: number; yoeMax: number }[]> = {
  google:    [{ name: "L3", rank: 3, yoeMin: 0, yoeMax: 2 }, { name: "L4", rank: 4, yoeMin: 2, yoeMax: 5 }, { name: "L5", rank: 5, yoeMin: 5, yoeMax: 9 }, { name: "L6", rank: 6, yoeMin: 8, yoeMax: 14 }, { name: "L7", rank: 7, yoeMin: 12, yoeMax: 20 }],
  meta:      [{ name: "E3", rank: 3, yoeMin: 0, yoeMax: 2 }, { name: "E4", rank: 4, yoeMin: 2, yoeMax: 5 }, { name: "E5", rank: 5, yoeMin: 5, yoeMax: 9 }, { name: "E6", rank: 6, yoeMin: 8, yoeMax: 14 }, { name: "E7", rank: 7, yoeMin: 12, yoeMax: 20 }],
  amazon:    [{ name: "SDE I", rank: 3, yoeMin: 0, yoeMax: 2 }, { name: "SDE II", rank: 4, yoeMin: 2, yoeMax: 5 }, { name: "SDE III", rank: 5, yoeMin: 5, yoeMax: 9 }, { name: "Principal (L6)", rank: 6, yoeMin: 8, yoeMax: 14 }, { name: "Sr Principal (L7)", rank: 7, yoeMin: 12, yoeMax: 20 }],
  microsoft: [{ name: "59", rank: 3, yoeMin: 0, yoeMax: 2 }, { name: "61", rank: 4, yoeMin: 2, yoeMax: 5 }, { name: "63", rank: 5, yoeMin: 5, yoeMax: 9 }, { name: "65", rank: 6, yoeMin: 8, yoeMax: 14 }, { name: "67", rank: 7, yoeMin: 12, yoeMax: 20 }],
  uber:      [{ name: "L3", rank: 3, yoeMin: 0, yoeMax: 2 }, { name: "L4", rank: 4, yoeMin: 2, yoeMax: 5 }, { name: "L5a", rank: 5, yoeMin: 5, yoeMax: 9 }, { name: "L5b", rank: 6, yoeMin: 8, yoeMax: 14 }, { name: "L6", rank: 7, yoeMin: 12, yoeMax: 20 }],
  airbnb:    [{ name: "IC2", rank: 3, yoeMin: 0, yoeMax: 2 }, { name: "IC3", rank: 4, yoeMin: 2, yoeMax: 5 }, { name: "IC4", rank: 5, yoeMin: 5, yoeMax: 9 }, { name: "IC5", rank: 6, yoeMin: 8, yoeMax: 14 }, { name: "IC6", rank: 7, yoeMin: 12, yoeMax: 20 }],
  netflix:   [{ name: "Senior", rank: 5, yoeMin: 5, yoeMax: 9 }, { name: "Staff", rank: 6, yoeMin: 8, yoeMax: 14 }, { name: "Principal", rank: 7, yoeMin: 12, yoeMax: 18 }, { name: "Sr Principal", rank: 8, yoeMin: 16, yoeMax: 25 }],
};

const roles = [
  { slug: "swe", name: "Software Engineer", family: RoleFamily.ENGINEERING, mult: 1.0 },
  { slug: "mle", name: "Machine Learning Engineer", family: RoleFamily.ENGINEERING, mult: 1.12 },
  { slug: "ds", name: "Data Scientist", family: RoleFamily.DATA, mult: 0.95 },
  { slug: "pm", name: "Product Manager", family: RoleFamily.PRODUCT, mult: 1.0 },
  { slug: "design", name: "Product Designer", family: RoleFamily.DESIGN, mult: 0.9 },
  { slug: "em", name: "Engineering Manager", family: RoleFamily.ENGINEERING, mult: 1.06 },
];

const locations = [
  { slug: "sf-bay", city: "San Francisco Bay Area", region: "CA", country: "USA", countryCode: "US", costIndex: 1.6 },
  { slug: "nyc", city: "New York", region: "NY", country: "USA", countryCode: "US", costIndex: 1.5 },
  { slug: "seattle", city: "Seattle", region: "WA", country: "USA", countryCode: "US", costIndex: 1.3 },
  { slug: "remote-us", city: "Remote", region: null, country: "USA", countryCode: "US", costIndex: 1.0 },
  { slug: "bangalore", city: "Bengaluru", region: "KA", country: "India", countryCode: "IN", costIndex: 0.35 },
  { slug: "london", city: "London", region: null, country: "United Kingdom", countryCode: "GB", costIndex: 1.2 },
  { slug: "singapore", city: "Singapore", region: null, country: "Singapore", countryCode: "SG", costIndex: 1.15 },
];

// Compensation baseline at SF rates by canonical rank (USD)
const baseline: Record<number, { base: number; bonus: number; equity: number; signOn: number }> = {
  3: { base: 160_000, bonus: 15_000, equity: 30_000,  signOn: 25_000 },
  4: { base: 195_000, bonus: 25_000, equity: 80_000,  signOn: 40_000 },
  5: { base: 235_000, bonus: 40_000, equity: 150_000, signOn: 65_000 },
  6: { base: 285_000, bonus: 60_000, equity: 290_000, signOn: 95_000 },
  7: { base: 345_000, bonus: 95_000, equity: 510_000, signOn: 130_000 },
  8: { base: 410_000, bonus: 135_000, equity: 870_000, signOn: 160_000 },
};

// Company-level compensation profile multipliers
const companyProfile: Record<string, { base: number; bonus: number; equity: number; signOn: number }> = {
  google:    { base: 1.00, bonus: 1.05, equity: 1.10, signOn: 0.95 },
  meta:      { base: 1.05, bonus: 1.10, equity: 1.25, signOn: 1.10 },
  amazon:    { base: 0.88, bonus: 0.50, equity: 0.95, signOn: 1.60 },
  microsoft: { base: 0.85, bonus: 0.90, equity: 0.80, signOn: 0.80 },
  uber:      { base: 0.95, bonus: 1.00, equity: 1.00, signOn: 1.00 },
  airbnb:    { base: 1.00, bonus: 1.00, equity: 1.10, signOn: 1.05 },
  netflix:   { base: 1.55, bonus: 0.10, equity: 0.05, signOn: 0.20 },
};

// Cross-company canonical mappings (by rank)
function buildLevelMappings(levelLookup: Map<string, { id: string; rank: number }[]>) {
  const pairs: { fromLevelId: string; toLevelId: string; confidence: number }[] = [];
  const slugs = Object.keys(ladders);
  for (const a of slugs) {
    for (const b of slugs) {
      if (a === b) continue;
      const aLevels = levelLookup.get(a)!;
      const bLevels = levelLookup.get(b)!;
      for (const la of aLevels) {
        const match = bLevels.find((lb) => lb.rank === la.rank);
        if (match) pairs.push({ fromLevelId: la.id, toLevelId: match.id, confidence: 0.92 });
      }
    }
  }
  return pairs;
}

async function main() {
  console.log("→ wiping existing data");
  await prisma.salaryEntry.deleteMany();
  await prisma.levelMapping.deleteMany();
  await prisma.level.deleteMany();
  await prisma.location.deleteMany();
  await prisma.role.deleteMany();
  await prisma.company.deleteMany();

  console.log("→ seeding companies");
  for (const c of companies) {
    await prisma.company.create({ data: c });
  }

  console.log("→ seeding roles");
  for (const r of roles) {
    const { mult: _mult, ...rest } = r;
    await prisma.role.create({ data: rest });
  }

  console.log("→ seeding locations");
  for (const l of locations) {
    await prisma.location.create({ data: l });
  }

  console.log("→ seeding levels");
  const companyMap = new Map<string, string>();
  for (const c of await prisma.company.findMany()) companyMap.set(c.slug, c.id);

  const levelLookup = new Map<string, { id: string; rank: number }[]>();
  for (const [slug, ladder] of Object.entries(ladders)) {
    const companyId = companyMap.get(slug)!;
    const entries: { id: string; rank: number }[] = [];
    for (const lv of ladder) {
      const created = await prisma.level.create({ data: { ...lv, companyId } });
      entries.push({ id: created.id, rank: created.rank });
    }
    levelLookup.set(slug, entries);
  }

  console.log("→ seeding level mappings");
  const mappings = buildLevelMappings(levelLookup);
  for (const m of mappings) await prisma.levelMapping.create({ data: m });

  console.log("→ generating salary entries");
  const roleRows = await prisma.role.findMany();
  const locRows = await prisma.location.findMany();
  const levelRows = await prisma.level.findMany();
  const companyRows = await prisma.company.findMany();

  const byCompany = new Map(companyRows.map((c) => [c.id, c]));

  let count = 0;
  const batch: any[] = [];
  for (const lvl of levelRows) {
    const company = byCompany.get(lvl.companyId)!;
    const profile = companyProfile[company.slug];
    const rankBase = baseline[lvl.rank];
    if (!rankBase) continue;

    for (const loc of locRows) {
      for (const role of roleRows) {
        const roleMult = roles.find((r) => r.slug === role.slug)!.mult;
        // 2-4 entries per (company, level, location, role) bucket
        const samples = 2 + Math.floor(rng() * 3);
        for (let i = 0; i < samples; i++) {
          // Location adjustment: base scales fully with cost index; equity & bonus less so.
          const locBase = loc.costIndex;
          const locEquity = 0.55 + 0.45 * loc.costIndex; // dampened
          const base = jitter(rankBase.base * profile.base * roleMult * locBase, 0.08);
          const bonus = jitter(rankBase.bonus * profile.bonus * roleMult * locBase, 0.18);
          const equity = jitter(rankBase.equity * profile.equity * roleMult * locEquity, 0.22);
          const signOn = rng() < 0.6 ? jitter(rankBase.signOn * profile.signOn * locBase, 0.25) : 0;
          const total = base + bonus + equity + Math.round(signOn / 4); // sign-on amortized over 4y
          const yoe = lvl.yoeMin! + Math.floor(rng() * Math.max(1, (lvl.yoeMax! - lvl.yoeMin!)));
          const yearsAtCompany = Math.floor(rng() * Math.min(4, yoe + 1));
          const submittedAt = new Date(
            Date.UTC(2023 + Math.floor(rng() * 3), Math.floor(rng() * 12), 1 + Math.floor(rng() * 27)),
          );

          batch.push({
            companyId: company.id,
            roleId: role.id,
            levelId: lvl.id,
            locationId: loc.id,
            yoe,
            yearsAtCompany,
            currency: "USD",
            baseSalary: base,
            bonus,
            equity,
            signOn,
            totalComp: total,
            submittedAt,
            verifiedAt: rng() < 0.7 ? submittedAt : null,
          });
          count++;
        }
      }
    }
  }

  // Bulk insert in chunks
  const chunkSize = 200;
  for (let i = 0; i < batch.length; i += chunkSize) {
    await prisma.salaryEntry.createMany({ data: batch.slice(i, i + chunkSize) });
  }
  console.log(`→ inserted ${count} salary entries`);
  console.log("✓ seed complete");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
