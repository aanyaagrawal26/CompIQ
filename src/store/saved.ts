"use client";

/**
 * Personalized workspace store — saved companies, offer comparisons, and career
 * simulations. Persisted to localStorage so a user's workspace survives reloads
 * without any auth or schema change. Shape mirrors what the (future) Comparison
 * / SavedSearch Prisma models would hold, so it can be promoted to server-backed
 * persistence later without touching call sites.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface SavedCompany {
  slug: string;
  name: string;
  logoColor: string | null;
  p50?: number;
  savedAt: number;
}

export interface ComparisonSelection {
  company: string;
  level: string;
  location: string;
}

export interface SavedComparison {
  id: string;
  a: ComparisonSelection;
  b: ComparisonSelection;
  label: string;
  savedAt: number;
}

export interface SavedSimulation {
  id: string;
  form: { company: string; role: string; level: string; location: string; yoe: number; currentTotal: number };
  label: string;
  savedAt: number;
}

interface SavedState {
  companies: SavedCompany[];
  comparisons: SavedComparison[];
  simulations: SavedSimulation[];
  toggleCompany: (c: Omit<SavedCompany, "savedAt">) => void;
  isCompanySaved: (slug: string) => boolean;
  addComparison: (c: Omit<SavedComparison, "id" | "savedAt">) => void;
  removeComparison: (id: string) => void;
  addSimulation: (s: Omit<SavedSimulation, "id" | "savedAt">) => void;
  removeSimulation: (id: string) => void;
  clearAll: () => void;
}

const cmpKey = (a: ComparisonSelection, b: ComparisonSelection) =>
  `${a.company}|${a.level}|${a.location}__${b.company}|${b.level}|${b.location}`;

export const useSaved = create<SavedState>()(
  persist(
    (set, get) => ({
      companies: [],
      comparisons: [],
      simulations: [],

      toggleCompany: (c) =>
        set((state) => {
          const exists = state.companies.some((x) => x.slug === c.slug);
          return {
            companies: exists
              ? state.companies.filter((x) => x.slug !== c.slug)
              : [{ ...c, savedAt: Date.now() }, ...state.companies],
          };
        }),

      isCompanySaved: (slug) => get().companies.some((x) => x.slug === slug),

      addComparison: (c) =>
        set((state) => {
          const id = cmpKey(c.a, c.b);
          if (state.comparisons.some((x) => x.id === id)) return state;
          return { comparisons: [{ ...c, id, savedAt: Date.now() }, ...state.comparisons] };
        }),
      removeComparison: (id) =>
        set((state) => ({ comparisons: state.comparisons.filter((x) => x.id !== id) })),

      addSimulation: (s) =>
        set((state) => {
          const id = `${s.form.company}|${s.form.level}|${s.form.location}|${s.form.yoe}`;
          if (state.simulations.some((x) => x.id === id)) return state;
          return { simulations: [{ ...s, id, savedAt: Date.now() }, ...state.simulations] };
        }),
      removeSimulation: (id) =>
        set((state) => ({ simulations: state.simulations.filter((x) => x.id !== id) })),

      clearAll: () => set({ companies: [], comparisons: [], simulations: [] }),
    }),
    { name: "compiq.workspace" },
  ),
);

/** True once the persisted store has rehydrated — guards against SSR mismatch. */
export function useSavedHydrated(): boolean {
  return useHydration();
}

import { useEffect, useState } from "react";
function useHydration() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(useSaved.persist.hasHydrated());
    const unsub = useSaved.persist.onFinishHydration(() => setHydrated(true));
    return unsub;
  }, []);
  return hydrated;
}
