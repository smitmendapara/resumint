"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { SCAN_STAGES } from "@/lib/config/constants";

export interface ScanProgressProps {
  completedStages: number;
  percent: number;
}

export function ScanProgress({ completedStages, percent }: ScanProgressProps) {
  const activeIndex = Math.min(completedStages, SCAN_STAGES.length - 1);
  const activeStage = SCAN_STAGES[activeIndex];

  return (
    <div className="space-y-6" role="status" aria-live="polite">
      <div className="space-y-2 text-center">
        <p className="text-sm font-medium">
          {activeStage?.label ?? "Analyzing your resume"}…
        </p>
        <p className="text-muted-foreground text-xs">
          {percent}% · analyzing privately, nothing is stored
        </p>
      </div>

      <Progress value={percent} className="h-2" />

      <ol className="space-y-2.5">
        {SCAN_STAGES.map((stage, i) => {
          const done = i < completedStages;
          const active = i === completedStages;
          return (
            <li
              key={stage.id}
              className={cn(
                "flex items-center gap-3 text-sm transition-colors",
                done
                  ? "text-foreground"
                  : active
                    ? "text-foreground"
                    : "text-muted-foreground/60",
              )}
            >
              <span className="flex size-5 shrink-0 items-center justify-center">
                {done ? (
                  <CheckCircle2 className="text-success size-4" aria-hidden />
                ) : active ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  <span
                    className="border-muted-foreground/30 size-2 rounded-full border"
                    aria-hidden
                  />
                )}
              </span>
              <span>{stage.label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
