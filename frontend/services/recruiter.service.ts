import { ENDPOINTS } from "@/constants/endpoints";
import type { Job, JobFilters } from "@/types/job";
import type { Paginated } from "@/types/common";
import type { CompanyProfile, RecruiterDashboardData } from "@/types/recruiter";
import { api, cleanParams, http } from "./api";

export const recruiterService = {
  dashboard: (): Promise<RecruiterDashboardData> => http.get(ENDPOINTS.recruiter.dashboard),
  getCompany: (): Promise<CompanyProfile> => http.get(ENDPOINTS.recruiter.company),
  updateCompany: (patch: Partial<CompanyProfile>): Promise<CompanyProfile> => http.put(ENDPOINTS.recruiter.company, patch),
  async uploadLogo(file: File): Promise<string> {
    const form = new FormData();
    form.append("file", file);
    const res = await api.post<{ url: string }>(ENDPOINTS.recruiter.companyLogo, form);
    return res.data.url;
  },
  /** The recruiter's own jobs (published and drafts). */
  listJobs: (filters: JobFilters = {}): Promise<Paginated<Job>> => http.get(ENDPOINTS.recruiter.jobs, { params: cleanParams(filters) }),
};
