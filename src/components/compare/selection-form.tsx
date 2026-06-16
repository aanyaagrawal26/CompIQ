"use client";
import { Select } from "@/components/ui/input";
import { CompanyMark } from "@/components/ui/logo";

export interface Selection { company: string; level: string; location: string }
export interface Options {
  companies: { slug: string; name: string; logoColor: string | null }[];
  levelNames: string[];
  locations: { slug: string; city: string }[];
}

export function SelectionForm({
  side, color, value, options, onChange,
}: {
  side: "A" | "B";
  color: string;
  value: Selection;
  options: Options | null;
  onChange: (next: Selection) => void;
}) {
  const company = options?.companies.find((c) => c.slug === value.company);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="text-2xs uppercase tracking-wider font-medium" style={{ color }}>Offer {side}</div>
        {company && <CompanyMark name={company.name} color={company.logoColor} size={20} />}
      </div>
      <Select value={value.company} onChange={(e) => onChange({ ...value, company: e.target.value })} className="h-10 text-sm">
        <option value="">Company…</option>
        {options?.companies.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
      </Select>
      <Select value={value.level} onChange={(e) => onChange({ ...value, level: e.target.value })} className="h-10 text-sm">
        <option value="">Level…</option>
        {options?.levelNames.map((n) => <option key={n} value={n}>{n}</option>)}
      </Select>
      <Select value={value.location} onChange={(e) => onChange({ ...value, location: e.target.value })} className="h-10 text-sm">
        <option value="">Location…</option>
        {options?.locations.map((l) => <option key={l.slug} value={l.slug}>{l.city}</option>)}
      </Select>
    </div>
  );
}
