import { cn } from "@/lib/utils";
import { forwardRef } from "react";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...rest }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-10 w-full rounded-lg border border-border bg-elevated px-3 text-sm text-fg",
        "placeholder:text-fg-subtle focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/30",
        "transition-colors",
        className,
      )}
      {...rest}
    />
  ),
);
Input.displayName = "Input";

export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...rest }, ref) => (
    <select
      ref={ref}
      className={cn(
        "h-10 w-full rounded-lg border border-border bg-elevated px-3 pr-8 text-sm text-fg",
        "focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/30 transition-colors",
        "appearance-none cursor-pointer bg-no-repeat",
        className,
      )}
      style={{
        backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none' stroke='%23717179' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M1 1.5L6 6.5L11 1.5'/></svg>\")",
        backgroundPosition: "right 10px center",
        backgroundSize: "10px 7px",
      }}
      {...rest}
    >
      {children}
    </select>
  ),
);
Select.displayName = "Select";
