"use client";
import { SaveButton } from "@/components/saved/save-button";
import { useSaved, useSavedHydrated } from "@/store/saved";

export function SaveCompanyButton({
  slug, name, logoColor, p50,
}: {
  slug: string;
  name: string;
  logoColor: string | null;
  p50?: number;
}) {
  const hydrated = useSavedHydrated();
  const saved = useSaved((s) => s.companies.some((c) => c.slug === slug));
  const toggle = useSaved((s) => s.toggleCompany);

  return (
    <SaveButton
      saved={hydrated && saved}
      onClick={() => toggle({ slug, name, logoColor, p50 })}
      idleLabel="Save company"
      savedLabel="Saved"
    />
  );
}
