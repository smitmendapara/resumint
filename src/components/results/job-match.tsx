"use client";

import * as React from "react";
import {
  Briefcase,
  CheckCircle2,
  AlertTriangle,
  CircleDashed,
  Lock,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ExtractedContent } from "@/types/analysis";
import type { JdMatchResult } from "@/types/jd";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { matchJobDescription } from "@/lib/jd/match";
import { toneForNormalized, TONE_BAR, TONE_TEXT } from "@/components/results/tone";

const MIN_JD_LENGTH = 15;

function SkillGroup({
  title,
  items,
  variant,
  icon: Icon,
}: {
  title: string;
  items: string[];
  variant: "matched" | "partial" | "missing";
  icon: typeof CheckCircle2;
}) {
  if (items.length === 0) return null;
  const chip = {
    matched: "border-success/20 bg-success/10 text-success",
    partial: "border-warning/20 bg-warning/10 text-warning",
    missing: "border-destructive/20 bg-destructive/10 text-destructive",
  }[variant];
  const iconColor = {
    matched: "text-success",
    partial: "text-warning",
    missing: "text-destructive",
  }[variant];

  return (
    <div className="space-y-2">
      <h4 className="flex items-center gap-2 text-sm font-medium">
        <Icon className={cn("size-4", iconColor)} aria-hidden />
        {title}
        <span className="text-muted-foreground font-normal tabular-nums">
          ({items.length})
        </span>
      </h4>
      <div className="flex flex-wrap gap-1.5">
        {items.map((s) => (
          <span key={s} className={cn("rounded-md border px-2 py-1 text-xs", chip)}>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

export function JobMatch({
  content,
  initialJd = "",
}: {
  content: ExtractedContent;
  initialJd?: string;
}) {
  const [jd, setJd] = React.useState(initialJd);
  // Auto-run during render (no effect) when a JD was provided at upload time.
  const [result, setResult] = React.useState<JdMatchResult | null>(() =>
    initialJd.trim().length >= MIN_JD_LENGTH
      ? matchJobDescription(initialJd, content)
      : null,
  );

  const canMatch = jd.trim().length >= MIN_JD_LENGTH;

  const run = React.useCallback(() => {
    if (!canMatch) return;
    setResult(matchJobDescription(jd, content));
  }, [jd, content, canMatch]);

  const tone = result ? toneForNormalized(result.score / 100) : "warning";

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="space-y-1">
          <h3 className="flex items-center gap-2 text-base font-semibold">
            <Briefcase className="size-4" aria-hidden />
            Match against a job
          </h3>
          <p className="text-muted-foreground text-sm">
            Paste a job description to see how well your resume lines up. This is
            a separate relevance check — it doesn&apos;t affect your resume score.
          </p>
        </div>

        <Textarea
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          placeholder="Paste the full job description here — including the requirements and responsibilities…"
          className="min-h-40 resize-y"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-muted-foreground/80 inline-flex items-center gap-1.5 text-xs">
            <Lock className="size-3.5" aria-hidden />
            Analyzed in your browser — the job description is never uploaded.
          </p>
          <div className="flex items-center gap-2">
            {jd.trim().length > 0 && !canMatch ? (
              <span className="text-muted-foreground/80 text-xs">
                Paste a bit more to check
              </span>
            ) : null}
            <Button onClick={run} disabled={!canMatch}>
              <Sparkles aria-hidden />
              Check match
            </Button>
          </div>
        </div>
      </div>

      {result ? (
        <div className="border-border space-y-6 border-t pt-6">
          {result.totalKeywords === 0 ? (
            <p className="text-muted-foreground text-sm">
              {result.recommendations[0]}
            </p>
          ) : (
            <>
              <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-medium">Relevance match</span>
                  <span className={cn("text-2xl font-semibold tabular-nums", TONE_TEXT[tone])}>
                    {result.score}%
                  </span>
                </div>
                <div className="bg-muted h-2 w-full overflow-hidden rounded-full">
                  <div
                    className={cn("h-full rounded-full transition-all", TONE_BAR[tone])}
                    style={{ width: `${result.score}%` }}
                  />
                </div>
                <p className="text-muted-foreground text-xs">
                  {result.matched.length} of {result.totalKeywords} key skills
                  fully covered.
                </p>
              </div>

              {result.experienceNote ? (
                <p className="text-muted-foreground bg-muted/50 rounded-lg px-3 py-2 text-sm">
                  {result.experienceNote}
                </p>
              ) : null}

              <div className="grid gap-5 sm:grid-cols-3">
                <SkillGroup title="Covered" items={result.matched} variant="matched" icon={CheckCircle2} />
                <SkillGroup title="Partially covered" items={result.partial} variant="partial" icon={AlertTriangle} />
                <SkillGroup title="Missing" items={result.missing} variant="missing" icon={CircleDashed} />
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium">Recommendations</h4>
                <ul className="space-y-2">
                  {result.recommendations.map((r, i) => (
                    <li key={i} className="text-muted-foreground flex gap-2 text-sm">
                      <span className="text-foreground">•</span>
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
