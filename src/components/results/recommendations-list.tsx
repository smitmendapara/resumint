import { ArrowRight } from "lucide-react";
import type { Recommendation } from "@/types/analysis";
import { CATEGORY_LABELS } from "@/lib/config/scoring-weights";

export function RecommendationsList({
  recommendations,
}: {
  recommendations: Recommendation[];
}) {
  if (recommendations.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No specific recommendations — your resume covers the fundamentals well.
      </p>
    );
  }

  return (
    <ol className="space-y-4">
      {recommendations.map((rec, i) => (
        <li
          key={rec.id}
          className="border-border bg-card rounded-xl border p-5"
        >
          <div className="flex items-start gap-3">
            <span className="bg-primary text-primary-foreground flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1 space-y-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold">{rec.issue}</p>
                  <span className="text-muted-foreground text-xs">
                    {CATEGORY_LABELS[rec.category]}
                  </span>
                </div>
                <p className="text-muted-foreground text-sm">
                  <span className="text-foreground font-medium">Why it matters: </span>
                  {rec.why}
                </p>
                <p className="text-muted-foreground text-sm">
                  <span className="text-foreground font-medium">How to improve: </span>
                  {rec.how}
                </p>
              </div>

              {rec.example ? (
                <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-stretch">
                  <div className="border-destructive/20 bg-destructive/5 rounded-lg border p-3">
                    <p className="text-destructive mb-1 text-[11px] font-medium uppercase tracking-wide">
                      Before
                    </p>
                    <p className="text-sm">{rec.example.before}</p>
                  </div>
                  <div className="text-muted-foreground hidden items-center justify-center sm:flex">
                    <ArrowRight className="size-4" aria-hidden />
                  </div>
                  <div className="border-success/20 bg-success/5 rounded-lg border p-3">
                    <p className="text-success mb-1 text-[11px] font-medium uppercase tracking-wide">
                      After
                    </p>
                    <p className="text-sm">{rec.example.after}</p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
