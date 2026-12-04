import { ENDPOINTS } from "@/constants/endpoints";
import type { Job, JobFilters, JobFormValues } from "@/types/job";
import type { Paginated } from "@/types/common";
import { cleanParams, http } from "./api";

export const jobService = {
  /** Public list: published jobs only. */
  list: (filters: JobFilters = {}): Promise<Paginated<Job>> => http.get(ENDPOINTS.jobs.list, { params: cleanParams(filters) }),
  get: (id: string): Promise<Job> => http.get(ENDPOINTS.jobs.detail(id)),
  create: (values: JobFormValues): Promise<Job> => http.post(ENDPOINTS.jobs.create, values),
  update: (id: string, values: JobFormValues): Promise<Job> => http.put(ENDPOINTS.jobs.update(id), values),
  remove: (id: string): Promise<void> => http.delete(ENDPOINTS.jobs.remove(id)),
  setActive: (id: string, isActive: boolean): Promise<Job> => http.patch(ENDPOINTS.jobs.setActive(id), { isActive }),
};
