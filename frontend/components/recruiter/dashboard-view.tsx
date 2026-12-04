"use client";
import Link from "next/link";
import { Briefcase, CalendarX, CheckCircle2, FileEdit, Plus } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/common/page-header";
import { StatCard } from "@/components/common/stat-card";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { PageSkeleton } from "@/components/common/skeletons";
import { useAsync } from "@/hooks/use-async";
import { recruiterService } from "@/services/recruiter.service";
import { employmentLabel } from "@/constants/job";
import { formatDate, timeAgo } from "@/lib/utils";

export function RecruiterDashboardView() {
  const { data, error, initialLoading, reload } = useAsync(() => recruiterService.dashboard(), []);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (initialLoading || !data) return <PageSkeleton />;
  const { totals, recentJobs } = data;

  return (
    <div className="space-y-6">
      <PageHeader title="Recruiter overview" description="A snapshot of your job postings." actions={<Button asChild><Link href="/recruiter/jobs/new"><Plus /> Post a job</Link></Button>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total jobs" value={totals.totalJobs} icon={Briefcase} tone="indigo" />
        <StatCard label="Published" value={totals.published} icon={CheckCircle2} tone="emerald" hint="Visible on the public site" />
        <StatCard label="Drafts" value={totals.drafts} icon={FileEdit} tone="sky" />
        <StatCard label="Past deadline" value={totals.expired} icon={CalendarX} tone="rose" hint="Published but closed" />
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between"><CardTitle>Recent jobs</CardTitle><Button asChild variant="ghost" size="sm"><Link href="/recruiter/jobs">Manage all</Link></Button></CardHeader>
        <CardContent>
          {recentJobs.length === 0 ? (
            <EmptyState icon={Briefcase} title="You haven't posted a job yet" description="Create your first job and it will appear on the public job list." action={<Button asChild><Link href="/recruiter/jobs/new">Post a job</Link></Button>} />
          ) : (
            <ul className="divide-y">
              {recentJobs.map((j) => (
                <li key={j.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <Avatar name={j.companyName} src={j.companyLogoUrl} className="size-9" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/recruiter/jobs/${j.id}/edit`} className="block truncate text-sm font-medium hover:text-primary hover:underline">{j.title}</Link>
                    <p className="truncate text-xs text-muted-foreground">{j.location} · {employmentLabel(j.employmentType)} · posted {timeAgo(j.postedAt)} · deadline {formatDate(j.deadline)}</p>
                  </div>
                  <Badge variant={j.isActive ? "success" : "outline"}>{j.isActive ? "Published" : "Draft"}</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
