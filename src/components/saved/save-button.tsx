"use client";
import { Bookmark, BookmarkCheck, Check } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Presentational save toggle. `saved` drives the active state; `mode="toggle"`
 * flips bookmark on/off, `mode="add"` shows a one-shot "Saved ✓" confirmation.
 */
export function SaveButton({
  saved,
  onClick,
  idleLabel = "Save",
  savedLabel = "Saved",
  mode = "toggle",
  className,
}: {
  saved: boolean;
  onClick: () => void;
  idleLabel?: string;
  savedLabel?: string;
  mode?: "toggle" | "add";
  className?: string;
}) {
  const Icon = saved ? (mode === "add" ? Check : BookmarkCheck) : Bookmark;
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border text-sm font-medium transition-all active:scale-[0.97]",
        saved
          ? "border-accent/40 bg-accent/10 text-accent"
          : "border-border bg-elevated/60 text-fg-muted hover:text-fg hover:border-accent/30",
        className,
      )}
      aria-pressed={saved}
    >
      <Icon className="w-4 h-4" />
      {saved ? savedLabel : idleLabel}
    </button>
  );
}
