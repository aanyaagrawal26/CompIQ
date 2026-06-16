"use client";
import { CompanyMark } from "@/components/ui/logo";
import { Badge } from "@/components/ui/badge";
import { useMoney } from "@/lib/use-money";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp } from "lucide-react";

export interface SalaryRow {
  id: string;
  company: { name: string; slug: string; logoColor: string | null };
  role: { name: string; slug: string };
  level: { name: string; rank: number };
  location: { city: string; countryCode: string; slug: string };
  yoe: number;
  baseSalary: number;
  bonus: number;
  equity: number;
  signOn: number;
  totalComp: number;
}

interface Props {
  rows: SalaryRow[];
  sort: string;
  order: "asc" | "desc";
  onSort: (key: string) => void;
  loading?: boolean;
}

const headers: { key: string; label: string; align?: "right" }[] = [
  { key: "company", label: "Company" },
  { key: "role", label: "Role" },
  { key: "level", label: "Level" },
  { key: "location", label: "Location" },
  { key: "yoe", label: "YOE", align: "right" },
  { key: "baseSalary", label: "Base", align: "right" },
  { key: "totalComp", label: "Total", align: "right" },
];

export function SalaryTable({ rows, sort, order, onSort, loading }: Props) {
  const m = useMoney();
  return (
    <div className="rounded-2xl border border-border overflow-hidden bg-panel/50">
      <div className="overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-elevated/70 sticky top-0">
            <tr>
              {headers.map((h) => {
                const active = sort === h.key;
                return (
                  <th
                    key={h.key}
                    className={cn(
                      "h-11 px-4 t-eyebrow border-b border-border select-none cursor-pointer",
                      h.align === "right" ? "text-right" : "text-left",
                      active && "text-fg",
                    )}
                    onClick={() => onSort(h.key)}
                  >
                    <span className={cn("inline-flex items-center gap-1.5", h.align === "right" && "justify-end w-full")}>
                      {h.label}
                      {active && (order === "asc" ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading && Array.from({ length: 12 }).map((_, i) => (
              <tr key={`s-${i}`} className="border-b border-border">
                {headers.map((h) => (
                  <td key={h.key} className="h-13 px-4"><div className="h-3.5 skeleton w-24" /></td>
                ))}
              </tr>
            ))}

            {!loading && rows.length === 0 && (
              <tr><td colSpan={headers.length} className="text-center py-14 text-fg-subtle">No entries match these filters.</td></tr>
            )}

            {!loading && rows.map((r) => (
              <tr key={r.id} className="border-b border-border hover:bg-elevated/40 transition-colors">
                <td className="h-13 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <CompanyMark name={r.company.name} color={r.company.logoColor} size={26} />
                    <span className="text-fg font-medium">{r.company.name}</span>
                  </div>
                </td>
                <td className="h-13 px-4 py-3 text-fg-muted">{r.role.name}</td>
                <td className="h-13 px-4 py-3"><Badge>{r.level.name}</Badge></td>
                <td className="h-13 px-4 py-3 text-fg-muted">
                  {r.location.city} <span className="text-fg-subtle text-xs num">· {r.location.countryCode}</span>
                </td>
                <td className="h-13 px-4 py-3 text-right num text-fg-muted">{r.yoe}y</td>
                <td className="h-13 px-4 py-3 text-right num text-fg">{m.compact(r.baseSalary)}</td>
                <td className="h-13 px-4 py-3 text-right num text-accent font-semibold">{m.compact(r.totalComp)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
