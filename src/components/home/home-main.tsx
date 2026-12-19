"use client";

import {
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Upload,
  Lock,
  Zap,
  BadgeCheck,
} from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ResumeUploader } from "@/components/upload/resume-uploader";
import { ScanProgress } from "@/components/scan/scan-progress";
import { ResultsView } from "@/components/results/results-view";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Features } from "@/components/landing/features";
import { Faq } from "@/components/landing/faq";
import { useScanContext } from "@/components/scan/scan-context";
import { APP_DESCRIPTION, MAX_FILE_SIZE_LABEL } from "@/lib/config/constants";

const TRUST = [
  { icon: Zap, label: "Free & instant" },
  { icon: Lock, label: "Private" },
  { icon: BadgeCheck, label: "No sign-up" },
];

export function HomeMain() {
  const scan = useScanContext();
  if (!scan) return null;

  if (scan.status === "done" && scan.result) {
    return (
      <ResultsView
        result={scan.result}
        onReset={scan.reset}
        initialJd={scan.jobDescription}
      />
    );
  }

  const uploadCard =
    scan.status === "scanning" ? (
      <div className="py-2">
        <ScanProgress
          completedStages={scan.completedStages}
          percent={scan.percent}
        />
      </div>
    ) : scan.status === "error" ? (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <span className="bg-destructive/10 text-destructive flex size-12 items-center justify-center rounded-full">
          <AlertTriangle className="size-6" aria-hidden />
        </span>
        <div className="space-y-1">
          <p className="text-sm font-medium">We couldn&apos;t analyze that file</p>
          <p className="text-muted-foreground mx-auto max-w-sm text-sm">
            {scan.error?.message}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button onClick={scan.retry}>
            <RotateCcw aria-hidden />
            Try again
          </Button>
          <Button variant="outline" onClick={scan.reset}>
            <Upload aria-hidden />
            Upload a different file
          </Button>
        </div>
      </div>
    ) : (
      <div className="space-y-5">
        <ResumeUploader onScan={scan.scan} />
        <div className="border-border/70 space-y-2 border-t pt-4">
          <Label htmlFor="jd-input" className="text-xs font-medium">
            Optional — add a job description to also get a match score
          </Label>
          <Textarea
            id="jd-input"
            value={scan.jobDescription}
            onChange={(e) => scan.setJobDescription(e.target.value)}
            placeholder="Paste a job description here (optional). We'll show how well your resume matches it in the results."
            className="min-h-20 resize-y text-sm"
          />
        </div>
      </div>
    );

  return (
    <>
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="hero-backdrop pointer-events-none absolute inset-0 -z-10" aria-hidden />
        <div className="hero-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[400px]" aria-hidden />

        <Container className="flex flex-col items-center text-center">
          {/* Terminal-style eyebrow */}
          <div className="animate-in fade-in slide-in-from-bottom-3 duration-700 [animation-fill-mode:both]">
            <div className="border-border bg-card/70 text-muted-foreground inline-flex items-center gap-2.5 rounded-full border px-3 py-1 font-mono text-xs shadow-sm backdrop-blur">
              <span className="flex items-center gap-1" aria-hidden>
                <span className="size-2 rounded-full bg-[#ff5f57]" />
                <span className="size-2 rounded-full bg-[#febc2e]" />
                <span className="size-2 rounded-full bg-[#28c840]" />
              </span>
              <span className="text-foreground">resumint</span>
              <span>scan resume.pdf</span>
            </div>
          </div>

          <h1 className="animate-in fade-in slide-in-from-bottom-4 mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-balance duration-700 [animation-delay:80ms] [animation-fill-mode:both] sm:text-5xl md:text-6xl">
            Know how strong your resume really is.
          </h1>

          <p className="text-muted-foreground animate-in fade-in slide-in-from-bottom-4 mt-5 max-w-2xl text-lg text-pretty duration-700 [animation-delay:160ms] [animation-fill-mode:both]">
            {APP_DESCRIPTION}
          </p>

          <div className="text-muted-foreground animate-in fade-in mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm duration-700 [animation-delay:240ms] [animation-fill-mode:both]">
            {TRUST.map((t) => (
              <span key={t.label} className="inline-flex items-center gap-1.5">
                <t.icon className="size-4" aria-hidden />
                {t.label}
              </span>
            ))}
          </div>

          <Card
            id="upload"
            className="animate-in fade-in zoom-in-95 mt-10 w-full max-w-xl duration-700 [animation-delay:320ms] [animation-fill-mode:both]"
          >
            <CardContent>{uploadCard}</CardContent>
          </Card>

          <p className="text-muted-foreground/80 animate-in fade-in mt-4 inline-flex items-center gap-1.5 text-xs duration-700 [animation-delay:420ms] [animation-fill-mode:both]">
            <ShieldCheck className="size-3.5" aria-hidden />
            PDF only · Max {MAX_FILE_SIZE_LABEL} · analyzed privately, never shared
          </p>
        </Container>
      </section>

      <HowItWorks />
      <Features />
      <Faq />
    </>
  );
}
