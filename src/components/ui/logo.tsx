import { cn } from "@/lib/utils";

/** Letter-mark logo placeholder — uses the company's brand color and first letter. */
export function CompanyMark({
  name,
  color,
  size = 28,
  className,
}: {
  name: string;
  color?: string | null;
  size?: number;
  className?: string;
}) {
  const initial = name.charAt(0).toUpperCase();
  const bg = color ?? "#1F1F23";
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-md font-semibold text-white shrink-0",
        "shadow-[0_1px_0_0_rgba(255,255,255,0.08)_inset,0_0_0_1px_rgba(0,0,0,0.3)]",
        className,
      )}
      style={{ background: bg, width: size, height: size, fontSize: size * 0.45 }}
      aria-hidden
    >
      {initial}
    </div>
  );
}
