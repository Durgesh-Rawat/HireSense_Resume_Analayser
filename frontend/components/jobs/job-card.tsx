"use client";
import Link from "next/link";
import { Clock, MapPin, Wallet } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SkillChips } from "@/components/common/skill-chips";
import { employmentLabel } from "@/constants/job";
import { formatSalary, timeAgo } from "@/lib/utils";
import type { Job } from "@/types/job";

export function JobCard({ job, detailsHref }: { job: Job; detailsHref: string }) {
  return (
    <Card className="flex h-full flex-col p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start gap-3">
        <Avatar name={job.companyName} src={job.companyLogoUrl} className="size-11 rounded-xl text-sm" />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 leading-snug font-semibold">
            <Link href={detailsHref} className="hover:text-primary hover:underline">{job.title}</Link>
          </h3>
          <p className="truncate text-sm text-muted-foreground">{job.companyName}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{job.location}</span>
        <span className="inline-flex items-center gap-1"><Wallet className="size-3.5" />{formatSalary(job.salaryMin, job.salaryMax)}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge variant="accent">{employmentLabel(job.employmentType)}</Badge>
        <Badge variant="outline">{job.experienceRequired}</Badge>
      </div>

      <div className="mt-3"><SkillChips skills={job.requiredSkills} max={4} /></div>

      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Clock className="size-3.5" />{timeAgo(job.postedAt)}</span>
        <Button asChild variant="outline" size="sm"><Link href={detailsHref}>View details</Link></Button>
      </div>
    </Card>
  );
}
