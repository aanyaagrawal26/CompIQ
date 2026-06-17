"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Command, Building2, MapPin, Layers, Briefcase, CornerDownLeft } from "lucide-react";
import { CompanyMark } from "@/components/ui/logo";

interface Options {
  companies: { slug: string; name: string; logoColor?: string | null }[];
  roles: { slug: string; name: string }[];
  locations: { slug: string; city: string }[];
  levelNames: string[];
}

interface Result {
  kind: "company" | "location" | "role" | "level";
  label: string;
  href: string;
  slug?: string;
  color?: string | null;
}

const KIND_META = {
  company: { icon: Building2, tag: "Company" },
  location: { icon: MapPin, tag: "Location" },
  role: { icon: Briefcase, tag: "Role" },
  level: { icon: Layers, tag: "Level" },
} as const;

/** Real global search — fuzzy-matches companies, locations, roles, and levels and routes to them. */
export function GlobalSearch() {
  const router = useRouter();
  const [options, setOptions] = useState<Options | null>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/filter-options").then((r) => r.json()).then(setOptions).catch(() => {});
  }, []);

  // ⌘K / Ctrl-K to focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Click-outside to close.
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const results = useMemo<Result[]>(() => {
    if (!options || !q.trim()) return [];
    const term = q.toLowerCase();
    const out: Result[] = [];
    for (const c of options.companies) {
      if (c.name.toLowerCase().includes(term)) {
        out.push({ kind: "company", label: c.name, href: `/companies/${c.slug}`, slug: c.slug, color: c.logoColor });
      }
    }
    for (const l of options.locations) {
      if (l.city.toLowerCase().includes(term)) {
        out.push({ kind: "location", label: l.city, href: `/explorer?location=${l.slug}` });
      }
    }
    for (const r of options.roles) {
      if (r.name.toLowerCase().includes(term)) {
        out.push({ kind: "role", label: r.name, href: `/explorer?role=${r.slug}` });
      }
    }
    for (const name of options.levelNames) {
      if (name.toLowerCase().includes(term)) {
        out.push({ kind: "level", label: name, href: `/levels` });
      }
    }
    return out.slice(0, 8);
  }, [options, q]);

  useEffect(() => { setActive(0); }, [q]);

  const go = (r: Result) => {
    setOpen(false);
    setQ("");
    router.push(r.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter" && results[active]) { e.preventDefault(); go(results[active]); }
    else if (e.key === "Escape") { setOpen(false); inputRef.current?.blur(); }
  };

  return (
    <div className="relative flex-1" ref={boxRef}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-subtle pointer-events-none" />
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Search companies, levels…"
        className="h-9 w-full rounded-lg border border-border bg-elevated/60 pl-9 pr-14 text-sm placeholder:text-fg-subtle
                   focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/30 transition-colors"
      />
      <kbd className="hidden md:flex absolute right-2.5 top-1/2 -translate-y-1/2 items-center gap-0.5 text-xs text-fg-subtle bg-canvas border border-border rounded px-1.5 py-0.5">
        <Command className="w-3 h-3" />K
      </kbd>

      {open && q.trim() && (
        <div className="absolute left-0 right-0 top-full mt-1.5 rounded-xl border border-border bg-panel/95 backdrop-blur-xl shadow-2xl z-50 p-1.5 max-h-[60vh] overflow-auto animate-in">
          {results.length === 0 ? (
            <div className="px-3 py-6 text-center text-sm text-fg-subtle">
              No matches for “{q}”.
            </div>
          ) : (
            results.map((r, i) => {
              const Meta = KIND_META[r.kind];
              const Icon = Meta.icon;
              return (
                <button
                  key={`${r.kind}-${r.label}-${i}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(r)}
                  className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-left transition-colors ${
                    i === active ? "bg-elevated" : "hover:bg-elevated/60"
                  }`}
                >
                  {r.kind === "company" ? (
                    <CompanyMark name={r.label} color={r.color ?? null} size={22} />
                  ) : (
                    <span className="w-[22px] h-[22px] rounded-md bg-elevated border border-border flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5 text-fg-subtle" />
                    </span>
                  )}
                  <span className="text-sm text-fg flex-1 truncate">{r.label}</span>
                  <span className="text-2xs uppercase tracking-wider text-fg-subtle">{Meta.tag}</span>
                  {i === active && <CornerDownLeft className="w-3.5 h-3.5 text-fg-subtle" />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
