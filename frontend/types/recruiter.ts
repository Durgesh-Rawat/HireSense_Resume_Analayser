import type { Job } from "./job";

export interface CompanyProfile {
  id: string;
  name: string;
  logoUrl?: string | null;
  description: string;
  website?: string;
  location?: string;
  industry?: string;
  size?: string;
}

export interface RecruiterDashboardData {
  totals: { totalJobs: number; published: number; drafts: number; expired: number };
  recentJobs: Job[];
}
