"use client";

import {
  RotateCcw,
  FileText,
  Hash,
  UserRound,
  History,
} from "lucide-react";
import type { ReactNode } from "react";
import type { AnalysisResult } from "@/types/analysis";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScoreRing } from "@/components/results/score-ring";
import { CategoryScores } from "@/components/results/category-scores";
import { StrengthsList } from "@/components/results/strengths-list";
import { IssuesList } from "@/components/results/issues-list";
import { RecommendationsList } from "@/components/results/recommendations-list";
import { ContentOverview } from "@/components/results/content-overview";
import { AtsReport } from "@/components/results/ats-report";

function Section({
  title,
  description,
  count,
  children,
}: {
  title: string;
  description?: string;
  count?: number;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {title}
          {count !== undefined ? (
            <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs font-medium tabular-nums">
              {count}
            </span>
          ) : null}
        </CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground">{icon}</span>
      <div className="leading-tight">
        <p className="text-sm font-medium capitalize">{value}</p>
        <p className="text-muted-foreground text-xs">{label}</p>
      </div>
    </div>
  );
}

export function ResultsView({
  result,
  onReset,
}: {
  result: AnalysisResult;
  onReset: () => void;
}) {
  const { score, content, ats, meta, profile } = result;
  const criticalCount = score.issues.filter((i) => i.severity === "critical").length;

  return (
    <Container className="space-y-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Your resume analysis
          </h1>
          <p className="text-muted-foreground text-sm">
            A transparent, rule-based breakdown — not a prediction of hiring
            outcomes.
          </p>
          {result.cached ? (
            <p className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
              <History className="size-3.5" aria-hidden />
              Loaded instantly — we&apos;d already analyzed this exact file.
            </p>
          ) : null}
        </div>
        <Button variant="outline" onClick={onReset}>
          <RotateCcw aria-hidden />
          Scan another
        </Button>
      </div>

      {/* Score overview */}
      <Card>
        <CardContent className="flex flex-col items-center gap-6 py-8 sm:flex-row sm:items-center sm:gap-10">
          <ScoreRing score={score.overall} className="shrink-0" />
          <div className="w-full min-w-0 flex-1 space-y-4 text-center sm:text-left">
            <p className="text-lg font-medium text-pretty">{score.assessment}</p>
            <div className="flex flex-wrap justify-center gap-5 sm:justify-start">
              <Stat
                icon={<UserRound className="size-4" />}
                label="Profile"
                value={profile}
              />
              <Stat
                icon={<FileText className="size-4" />}
                label={meta.pageCount === 1 ? "Page" : "Pages"}
                value={String(meta.pageCount)}
              />
              <Stat
                icon={<Hash className="size-4" />}
                label="Words"
                value={String(meta.wordCount)}
              />
            </div>
            <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
              <CountBadge tone="destructive" n={criticalCount} label="critical" />
              <CountBadge
                tone="warning"
                n={score.issues.filter((i) => i.severity === "warning").length}
                label="warnings"
              />
              <CountBadge
                tone="info"
                n={score.issues.filter((i) => i.severity === "suggestion").length}
                label="suggestions"
              />
              <CountBadge
                tone="success"
                n={score.strengths.length}
                label="strengths"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Section
            title="Recommendations"
            description="Prioritized by impact. Start at the top."
            count={score.recommendations.length}
          >
            <RecommendationsList recommendations={score.recommendations} />
          </Section>
          <Section title="Issues & weaknesses" count={score.issues.length}>
            <IssuesList issues={score.issues} />
          </Section>
          <Section title="Strengths" count={score.strengths.length}>
            <StrengthsList strengths={score.strengths} />
          </Section>
          <Section
            title="Resume content overview"
            description="Verify what we extracted from your PDF."
          >
            <ContentOverview content={content} />
          </Section>
        </div>

        <div className="min-w-0 space-y-6">
          <Section title="Category scores">
            <CategoryScores categories={score.categories} />
          </Section>
          <Section title="ATS compatibility">
            <AtsReport ats={ats} content={content} />
          </Section>
        </div>
      </div>
    </Container>
  );
}

function CountBadge({
  tone,
  n,
  label,
}: {
  tone: "destructive" | "warning" | "info" | "success";
  n: number;
  label: string;
}) {
  const toneClass = {
    destructive: "text-destructive",
    warning: "text-warning",
    info: "text-info",
    success: "text-success",
  }[tone];
  return (
    <span className="border-border bg-card inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs">
      <span className={`font-semibold tabular-nums ${toneClass}`}>{n}</span>
      <span className="text-muted-foreground">{label}</span>
    </span>
  );
}
