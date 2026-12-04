import { LayoutDashboard, Building2, Briefcase, type LucideIcon } from "lucide-react";
import type { Role } from "@/types/auth";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

/** Only the recruiter workspace exists in this phase; other roles are sent to the public site. */
export const DASHBOARD_HOME: Record<Role, string> = {
  CANDIDATE: "/",
  RECRUITER: "/recruiter/dashboard",
  ADMIN: "/",
};

export const NAV_ITEMS: Record<Role, NavItem[]> = {
  CANDIDATE: [],
  RECRUITER: [
    { label: "Overview", href: "/recruiter/dashboard", icon: LayoutDashboard },
    { label: "Jobs", href: "/recruiter/jobs", icon: Briefcase },
    { label: "Company profile", href: "/recruiter/profile", icon: Building2 },
  ],
  ADMIN: [],
};
