"use client";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";

/** Slide-in navigation drawer for < lg viewports (the sidebar is hidden there). */
export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close on route change.
  useEffect(() => { setOpen(false); }, [pathname]);

  // Lock body scroll while open.
  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = prev; };
    }
  }, [open]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Open navigation"
        className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg border border-border bg-elevated/70 text-fg-muted hover:text-fg transition-colors"
      >
        <Menu className="w-4 h-4" />
      </button>

      <AnimatePresence>
        {open && (
          <div className="lg:hidden fixed inset-0 z-50">
            <motion.div
              className="absolute inset-0 bg-canvas/70 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              className="absolute left-0 top-0 bottom-0 w-72 max-w-[82%] glass-strong elev-3 flex flex-col"
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <div className="h-16 px-4 flex items-center justify-between hairline-b">
                <Link href="/" className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-secondary flex items-center justify-center">
                    <BarChart3 className="w-4 h-4 text-canvas" strokeWidth={2.5} />
                  </div>
                  <span className="text-base font-semibold tracking-tight">CompIQ</span>
                </Link>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close navigation"
                  className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-fg-muted hover:text-fg hover:bg-elevated/60 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="flex-1 px-3 py-3 flex flex-col gap-1 overflow-auto">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname.startsWith(item.href + "/");
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                        active
                          ? "bg-elevated text-fg shadow-[0_0_0_1px_hsl(var(--border))_inset]"
                          : "text-fg-muted hover:text-fg hover:bg-elevated/60",
                      )}
                    >
                      <Icon className={cn("w-4 h-4", active ? "text-accent" : "text-fg-subtle")} strokeWidth={2} />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
