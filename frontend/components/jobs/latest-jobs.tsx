"use client";
import Link from "next/link";
import { ArrowRight, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { JobCardSkeletons } from "@/components/common/skeletons";
import { JobCard } from "./job-card";
import { useAsync } from "@/hooks/use-async";
import { jobService } from "@/services/job.service";

/** Latest published jobs, loaded from the backend on every visit (nothing is hardcoded). */
export function LatestJobs() {
  const { data, error, initialLoading, reload } = useAsync(() => jobService.list({ page: 1, pageSize: 6, sort: "newest" }), []);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (initialLoading || !data) return <JobCardSkeletons />;
  if (data.items.length === 0) {
    return <EmptyState icon={Briefcase} title="No jobs published yet" description="Jobs created by recruiters will appear here as soon as they are published." action={<Button asChild><Link href="/register/recruiter">Post a job</Link></Button>} />;
  }
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.items.map((job) => <JobCard key={job.id} job={job} detailsHref={`/jobs/${job.id}`} />)}</div>
      <div className="mt-6 text-center"><Button asChild variant="outline"><Link href="/jobs">View all jobs <ArrowRight /></Link></Button></div>
    </div>
  );
}
