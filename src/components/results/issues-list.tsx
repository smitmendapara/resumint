import { AlertTriangle, AlertCircle, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Issue, IssueSeverity } from "@/types/analysis";
import { CATEGORY_LABELS } from "@/lib/config/scoring-weights";
import { SEVERITY_STYLES } from "@/components/results/tone";

const SEVERITY_ICON: Record<IssueSeverity, typeof AlertCircle> = {
  critical: AlertCircle,
  warning: AlertTriangle,
  suggestion: Lightbulb,
};

export function IssuesList({ issues }: { issues: Issue[] }) {
  if (issues.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No issues detected — nice work.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {issues.map((issue) => {
        const style = SEVERITY_STYLES[issue.severity];
        const Icon = SEVERITY_ICON[issue.severity];
        return (
          <li
            key={issue.id}
            className="border-border bg-card flex gap-3 rounded-xl border p-4"
          >
            <Icon className={cn("mt-0.5 size-5 shrink-0", style.icon)} aria-hidden />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium">{issue.title}</span>
                <span
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[11px] font-medium",
                    style.badge,
                  )}
                >
                  {style.label}
                </span>
                <span className="text-muted-foreground text-xs">
                  {CATEGORY_LABELS[issue.category]}
                </span>
              </div>
              <p className="text-muted-foreground text-sm">{issue.why}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
