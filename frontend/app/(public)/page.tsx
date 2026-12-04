import Link from "next/link";
import { ArrowRight, Briefcase, CalendarClock, ClipboardCheck, FilePlus2, PencilLine, Search, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LatestJobs } from "@/components/jobs/latest-jobs";
import { SITE } from "@/constants/site";

const STEPS = [
  { icon: UserPlus, title: "Create a recruiter account", text: "Register with your company name in under a minute." },
  { icon: FilePlus2, title: "Post a job", text: "Add the title, description, required skills, eligibility and deadline." },
  { icon: ClipboardCheck, title: "Publish", text: "Published jobs appear instantly on the public job list." },
  { icon: Search, title: "Visitors browse", text: "Anyone can search, filter and read the full job details." },
];
const RECRUITER_FEATURES = [
  { icon: Briefcase, title: "Post jobs in minutes", text: "Structured forms for skills, experience, salary and deadlines." },
  { icon: PencilLine, title: "Edit and manage", text: "Update, unpublish or delete your postings at any time." },
  { icon: ClipboardCheck, title: "Draft or publish", text: "Keep a job as a draft until you are ready to go live." },
  { icon: CalendarClock, title: "Application deadlines", text: "Jobs close automatically after their deadline." },
];

function SectionHeading({ kicker, title, text }: { kicker: string; title: string; text?: string }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <p className="text-sm font-semibold tracking-wide text-primary uppercase">{kicker}</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight">{title}</h2>
      {text && <p className="mt-3 text-muted-foreground">{text}</p>}
    </div>
  );
}

export default function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-accent/60 to-background">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-24">
          <Badge variant="accent" className="mb-4"><Briefcase /> Job portal</Badge>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{SITE.tagline}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
            {SITE.name} lets recruiters publish job openings and lets everyone browse them in one place.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg"><Link href="/jobs">Browse jobs <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="outline"><Link href="/register/recruiter">I&apos;m hiring</Link></Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Already have an account? <Link href="/login" className="font-medium text-primary hover:underline">Log in</Link>
          </p>
        </div>
      </section>

      {/* Latest jobs (live data from the backend) */}
      <section id="jobs" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading kicker="Latest openings" title="Recently published jobs" />
        <LatestJobs />
      </section>

      {/* How it works */}
      <section className="border-y bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeading kicker="How it works" title="From job post to public listing in four steps" />
          <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative rounded-xl border bg-card p-5">
                <span className="absolute -top-3 left-5 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">Step {i + 1}</span>
                <Icon className="mt-2 mb-3 size-6 text-primary" />
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading kicker="For recruiters" title="Everything you need to manage openings" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RECRUITER_FEATURES.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="p-5">
              <span className="mb-3 flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground"><Icon className="size-5" /></span>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-2xl bg-primary px-6 py-14 text-center text-primary-foreground">
          <h2 className="text-3xl font-semibold tracking-tight">Ready to post your first job?</h2>
          <p className="mx-auto mt-3 max-w-xl text-primary-foreground/80">Create a recruiter account and publish an opening in minutes.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="secondary"><Link href="/register/recruiter">Create recruiter account</Link></Button>
            <Button asChild size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"><Link href="/login">Log in</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}
