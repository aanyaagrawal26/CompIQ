"use client";
import { Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMoney } from "@/lib/use-money";
import { X, SlidersHorizontal } from "lucide-react";

const MIN_TOTAL_THRESHOLDS = [150000, 250000, 400000, 600000, 1000000];

export interface ExplorerFilters {
  company: string;
  role: string;
  level: string;
  location: string;
  minYoe: string;
  minTotal: string;
}

export interface FilterOptions {
  companies: { slug: string; name: string }[];
  roles: { slug: string; name: string }[];
  locations: { slug: string; city: string; country: string }[];
  levelNames: string[];
}

export function FiltersPanel({
  filters, options, onChange, onReset,
}: {
  filters: ExplorerFilters;
  options: FilterOptions | null;
  onChange: (next: ExplorerFilters) => void;
  onReset: () => void;
}) {
  const m = useMoney();
  const active = Object.values(filters).filter(Boolean).length;
  const set = <K extends keyof ExplorerFilters>(k: K, v: ExplorerFilters[K]) =>
    onChange({ ...filters, [k]: v });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5 text-xs text-fg-muted">
        <SlidersHorizontal className="w-3.5 h-3.5" />
        Filters
        {active > 0 && <Badge tone="accent">{active}</Badge>}
      </div>

      <Select value={filters.company} onChange={(e) => set("company", e.target.value)} className="w-36">
        <option value="">All companies</option>
        {options?.companies.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
      </Select>

      <Select value={filters.role} onChange={(e) => set("role", e.target.value)} className="w-44">
        <option value="">All roles</option>
        {options?.roles.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
      </Select>

      <Select value={filters.level} onChange={(e) => set("level", e.target.value)} className="w-28">
        <option value="">All levels</option>
        {options?.levelNames.map((n) => <option key={n} value={n}>{n}</option>)}
      </Select>

      <Select value={filters.location} onChange={(e) => set("location", e.target.value)} className="w-44">
        <option value="">All locations</option>
        {options?.locations.map((l) => <option key={l.slug} value={l.slug}>{l.city}</option>)}
      </Select>

      <Select value={filters.minYoe} onChange={(e) => set("minYoe", e.target.value)} className="w-28">
        <option value="">Any YOE</option>
        <option value="0">0+ years</option>
        <option value="2">2+ years</option>
        <option value="5">5+ years</option>
        <option value="8">8+ years</option>
        <option value="12">12+ years</option>
      </Select>

      <Select value={filters.minTotal} onChange={(e) => set("minTotal", e.target.value)} className="w-32">
        <option value="">Any total</option>
        {MIN_TOTAL_THRESHOLDS.map((v) => (
          <option key={v} value={v}>{m.compact(v)}+</option>
        ))}
      </Select>

      {active > 0 && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          <X className="w-3 h-3" /> Reset
        </Button>
      )}
    </div>
  );
}
