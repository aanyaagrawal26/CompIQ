import { cn } from "@/lib/utils";

export function Stat({
  label,
  value,
  hint,
  tone = "default",
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  tone?: "default" | "accent" | "warn" | "danger";
  className?: string;
}) {
  const toneClass =
    tone === "accent" ? "text-accent" :
    tone === "warn" ? "text-warn" :
    tone === "danger" ? "text-danger" : "text-fg";
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span className="t-eyebrow">{label}</span>
      <span className={cn("t-metric text-3xl", toneClass)}>{value}</span>
      {hint && <span className="text-xs text-fg-subtle">{hint}</span>}
    </div>
  );
}
