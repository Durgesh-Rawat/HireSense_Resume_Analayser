export type EmploymentType = "FULL_TIME" | "PART_TIME" | "INTERNSHIP" | "CONTRACT" | "REMOTE";
export type ExperienceLevel = "FRESHER" | "JUNIOR" | "MID" | "SENIOR";

export interface Job {
  id: string;
  title: string;
  companyId: string;
  companyName: string;
  companyLogoUrl?: string | null;
  location: string;
  employmentType: EmploymentType;
  experienceLevel: ExperienceLevel;
  /** Human readable, e.g. "0–2 years" */
  experienceRequired: string;
  educationRequirements: string;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  salaryMin?: number | null;
  salaryMax?: number | null;
  openings: number;
  deadline: string;
  postedAt: string;
  isActive: boolean;
}

export type JobSort = "newest" | "oldest" | "title" | "salary_high";

export interface JobFilters {
  q?: string;
  location?: string;
  employmentType?: EmploymentType | "";
  experienceLevel?: ExperienceLevel | "";
  skills?: string[];
  sort?: JobSort;
  page?: number;
  pageSize?: number;
  /** Recruiter/admin filters */
  isActive?: boolean;
  companyId?: string;
}

export interface JobFormValues {
  title: string;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  experienceLevel: ExperienceLevel;
  experienceRequired: string;
  educationRequirements: string;
  location: string;
  salaryMin?: number | null;
  salaryMax?: number | null;
  employmentType: EmploymentType;
  openings: number;
  deadline: string;
  /** true = Published (visible on the public site), false = Draft */
  isActive: boolean;
}
