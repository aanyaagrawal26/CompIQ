"use client";
import { PageHeader } from "@/components/layout/page-header";
import { FiltersPanel, type ExplorerFilters, type FilterOptions } from "@/components/explorer/filters-panel";
import { SalaryTable, type SalaryRow } from "@/components/explorer/salary-table";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

const EMPTY: ExplorerFilters = { company: "", role: "", level: "", location: "", minYoe: "", minTotal: "" };

export default function ExplorerPage() {
  const [filters, setFilters] = useState<ExplorerFilters>(EMPTY);
  const [options, setOptions] = useState<FilterOptions | null>(null);
  const [rows, setRows] = useState<SalaryRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("totalComp");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const [loading, setLoading] = useState(true);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Load filter options
  useEffect(() => {
    fetch("/api/filter-options")
      .then((r) => r.json())
      .then(setOptions)
      .catch(() => setOptions(null));
  }, []);

  // Honor deep-link filters from global search (?company= / ?role= / ?location= / ?level=).
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const keys: (keyof ExplorerFilters)[] = ["company", "role", "level", "location", "minYoe", "minTotal"];
    const next: Partial<ExplorerFilters> = {};
    let any = false;
    for (const k of keys) { const v = p.get(k); if (v) { next[k] = v; any = true; } }
    if (any) setFilters((f) => ({ ...f, ...next }));
  }, []);

  // Fetch when filters/sort change → reset page
  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => v && params.set(k, v));
    params.set("sort", sort);
    params.set("order", order);
    return params.toString();
  }, [filters, sort, order]);

  useEffect(() => { setPage(1); }, [queryString]);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/salaries?${queryString}&page=${page}&pageSize=50`)
      .then((r) => r.json())
      .then((data) => {
        setRows((prev) => (page === 1 ? data.items : [...prev, ...data.items]));
        setTotal(data.total);
      })
      .finally(() => setLoading(false));
  }, [queryString, page]);

  // Infinite scroll
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !loading && rows.length < total) {
        setPage((p) => p + 1);
      }
    }, { rootMargin: "200px" });
    obs.observe(el);
    return () => obs.disconnect();
  }, [loading, rows.length, total]);

  const onSort = (key: string) => {
    if (sort === key) setOrder((o) => (o === "desc" ? "asc" : "desc"));
    else { setSort(key); setOrder("desc"); }
  };

  const exportCSV = () => {
    const headers = ["Company", "Role", "Level", "Location", "YOE", "Base", "Bonus", "Equity", "Sign-on", "Total"];
    const lines = [headers.join(",")];
    for (const r of rows) {
      lines.push([r.company.name, r.role.name, r.level.name, r.location.city, r.yoe, r.baseSalary, r.bonus, r.equity, r.signOn, r.totalComp].join(","));
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "compiq-export.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader
        eyebrow="Explorer"
        title="Compensation explorer"
        description="Drill into ~4,300 verified compensation submissions across companies, roles, levels, and locations. Server-side filtered and sortable."
        actions={
          <Button variant="outline" size="md" onClick={exportCSV}>
            <Download className="w-3.5 h-3.5" /> Export CSV
          </Button>
        }
      />

      <div className="px-4 sm:px-8 pb-12 flex flex-col gap-5">
        <div className="sticky top-16 z-10 -mx-4 sm:-mx-8 px-4 sm:px-8 py-3 bg-canvas/70 backdrop-blur-md flex flex-col gap-3">
          <Card className="px-5 py-4">
            <FiltersPanel
              filters={filters}
              options={options}
              onChange={setFilters}
              onReset={() => setFilters(EMPTY)}
            />
          </Card>

          <div className="flex items-center justify-between text-sm text-fg-subtle">
            <span>
              Showing <span className="text-fg num">{rows.length.toLocaleString()}</span> of{" "}
              <span className="text-fg num">{total.toLocaleString()}</span> entries
            </span>
            <span className="hidden sm:block">Sorted by {sort} · {order}</span>
          </div>
        </div>

        <SalaryTable rows={rows} sort={sort} order={order} onSort={onSort} loading={loading && page === 1} />
        <div ref={sentinelRef} className="h-8 text-center text-2xs text-fg-subtle">
          {loading && page > 1 ? "Loading more…" : rows.length >= total ? "End of results" : ""}
        </div>
      </div>
    </>
  );
}
