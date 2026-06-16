import { cn } from "@/lib/utils";

type Tone = "default" | "accent" | "secondary" | "warn" | "danger" | "outline";

const toneClasses: Record<Tone, string> = {
  default: "bg-elevated text-fg-muted border-border",
  accent: "bg-accent/10 text-accent border-accent/30",
  secondary: "bg-secondary/15 text-secondary border-secondary/30",
  warn: "bg-warn/10 text-warn border-warn/30",
  danger: "bg-danger/10 text-danger border-danger/30",
  outline: "bg-transparent text-fg-muted border-border",
};

export function Badge({
  tone = "default",
  className,
  children,
}: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
