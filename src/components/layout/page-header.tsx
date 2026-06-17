import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  eyebrow?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col md:flex-row md:items-start md:justify-between gap-6 px-4 sm:px-8 py-6 sm:py-8", className)}>
      <div className="flex flex-col gap-2 max-w-3xl">
        {eyebrow && <div className="t-eyebrow text-accent">{eyebrow}</div>}
        <h1 className="t-h1">{title}</h1>
        {description && <p className="t-body text-fg-muted">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
