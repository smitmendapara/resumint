"use client";

import {
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Upload,
} from "lucide-react";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ResumeUploader } from "@/components/upload/resume-uploader";
import { ScanProgress } from "@/components/scan/scan-progress";
import { ResultsView } from "@/components/results/results-view";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Features } from "@/components/landing/features";
import { Faq } from "@/components/landing/faq";
import { useResumeScan } from "@/components/scan/use-resume-scan";
import { APP_DESCRIPTION, MAX_FILE_SIZE_LABEL } from "@/lib/config/constants";

export function HomeMain() {
  const scan = useResumeScan();

  if (scan.status === "done" && scan.result) {
    return <ResultsView result={scan.result} onReset={scan.reset} />;
  }

  return (
    <>
      <section className="py-16 sm:py-24">
        <Container className="flex flex-col items-center text-center">
        <Badge variant="secondary" className="mb-5 gap-1.5">
          <Sparkles className="size-3.5" aria-hidden />
          Free · Private · No sign-up
        </Badge>

        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl md:text-6xl">
          Know how strong your resume really is.
        </h1>

        <p className="text-muted-foreground mt-5 max-w-2xl text-lg text-pretty">
          {APP_DESCRIPTION}
        </p>

        <p className="text-muted-foreground mt-6 inline-flex items-center gap-1.5 text-sm">
          <ShieldCheck className="size-4" aria-hidden />
          PDF only · Max {MAX_FILE_SIZE_LABEL}
        </p>

        <Card id="upload" className="mt-10 w-full max-w-xl">
          <CardContent>
            {scan.status === "scanning" ? (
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
                  <p className="text-sm font-medium">
                    We couldn&apos;t analyze that file
                  </p>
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
              <ResumeUploader onScan={scan.scan} />
            )}
          </CardContent>
        </Card>
        </Container>
      </section>

      <HowItWorks />
      <Features />
      <Faq />
    </>
  );
}
