"use client";
import { useState } from "react";
import { Briefcase, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SearchBar } from "@/components/common/search-bar";
import { FilterSelect } from "@/components/common/filter-select";
import { Pagination } from "@/components/common/pagination";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { JobCardSkeletons } from "@/components/common/skeletons";
import { JobCard } from "./job-card";
import { useAsync } from "@/hooks/use-async";
import { useDebounce } from "@/hooks/use-debounce";
import { jobService } from "@/services/job.service";
import { COMMON_SKILLS, EMPLOYMENT_TYPES, EXPERIENCE_LEVELS, JOB_SORT_OPTIONS, LOCATIONS } from "@/constants/job";
import type { EmploymentType, ExperienceLevel, JobSort } from "@/types/job";

const PAGE_SIZE = 9;

/** Public job discovery UI: search, filters and the list of published jobs. */
export function JobsExplorer({ detailsBase }: { detailsBase: string }) {
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");
  const [level, setLevel] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [sort, setSort] = useState<JobSort>("newest");
  const [page, setPage] = useState(1);
  const debouncedQ = useDebounce(q);

  const { data, error, loading, initialLoading, reload } = useAsync(
    () =>
      jobService.list({
        q: debouncedQ, location, employmentType: type as EmploymentType | "", experienceLevel: level as ExperienceLevel | "",
        skills, sort, page, pageSize: PAGE_SIZE, isActive: true,
      }),
    [debouncedQ, location, type, level, skills, sort, page],
  );

  const resetPage = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPage(1);
  };
  const hasFilters = Boolean(q || location || type || level || skills.length);
  const clear = () => {
    setQ(""); setLocation(""); setType(""); setLevel(""); setSkills([]); setPage(1);
  };

  return (
    <div className="space-y-5">
      <>
          <Card className="space-y-3 p-4">
            <div className="grid gap-3 md:grid-cols-[1fr_auto]">
              <SearchBar value={q} onChange={resetPage(setQ)} placeholder="Search by job title, company or skill" />
              <FilterSelect value={sort} onChange={(v) => resetPage(setSort)((v || "newest") as JobSort)} options={JOB_SORT_OPTIONS} placeholder="Newest first" ariaLabel="Sort jobs" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <FilterSelect className="sm:w-full" value={location} onChange={resetPage(setLocation)} options={LOCATIONS.map((l) => ({ value: l, label: l }))} placeholder="Any location" />
              <FilterSelect className="sm:w-full" value={type} onChange={resetPage(setType)} options={EMPLOYMENT_TYPES} placeholder="Any job type" />
              <FilterSelect className="sm:w-full" value={level} onChange={resetPage(setLevel)} options={EXPERIENCE_LEVELS} placeholder="Any experience" />
              <FilterSelect
                className="sm:w-full"
                value=""
                onChange={(v) => v && !skills.includes(v) && resetPage(setSkills)([...skills, v])}
                options={COMMON_SKILLS.filter((s) => !skills.includes(s)).map((s) => ({ value: s, label: s }))}
                placeholder="Add skill filter"
              />
            </div>
            {(skills.length > 0 || hasFilters) && (
              <div className="flex flex-wrap items-center gap-2">
                {skills.map((s) => (
                  <Badge key={s} variant="accent" className="gap-1 pr-1">
                    {s}
                    <button aria-label={`Remove ${s} filter`} onClick={() => resetPage(setSkills)(skills.filter((x) => x !== s))} className="rounded-full p-0.5 hover:bg-indigo-100 cursor-pointer"><X /></button>
                  </Badge>
                ))}
                {hasFilters && <Button variant="ghost" size="sm" onClick={clear}>Clear all filters</Button>}
              </div>
            )}
          </Card>

          {error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : initialLoading ? (
            <JobCardSkeletons />
          ) : data && data.items.length === 0 ? (
            <EmptyState icon={Briefcase} title={hasFilters ? "No jobs match your search" : "No jobs published yet"} description={hasFilters ? "Try removing a filter or searching with different keywords." : "Jobs published by recruiters will appear here."} action={hasFilters ? <Button variant="outline" onClick={clear}>Clear filters</Button> : undefined} />
          ) : data ? (
            <div className={loading ? "opacity-60 transition-opacity" : "transition-opacity"}>
              <p className="mb-3 text-sm text-muted-foreground"><span className="font-medium text-foreground">{data.total}</span> job{data.total === 1 ? "" : "s"} found</p>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {data.items.map((job) => <JobCard key={job.id} job={job} detailsHref={`${detailsBase}/${job.id}`} />)}
              </div>
              <Card className="mt-4"><Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPageChange={setPage} /></Card>
            </div>
          ) : null}
      </>
    </div>
  );
}
