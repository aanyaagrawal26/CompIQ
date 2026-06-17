import {
  Building2, GitCompare, Layers, LayoutDashboard, LineChart, Sparkles, TableProperties,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** Shared primary navigation — consumed by the desktop sidebar and mobile drawer. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/explorer", label: "Explorer", icon: TableProperties },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/levels", label: "Levels", icon: Layers },
  { href: "/compare", label: "Compare offers", icon: GitCompare },
  { href: "/simulator", label: "Career simulator", icon: LineChart },
  { href: "/health-score", label: "Health score", icon: Sparkles },
];
