import { cn } from "@/lib/utils";
import type { CategoryScore } from "@/types/analysis";
import { CATEGORY_LABELS } from "@/lib/config/scoring-weights";
import { toneForNormalized, TONE_BAR, TONE_TEXT } from "@/components/results/tone";

export function CategoryScores({ categories }: { categories: CategoryScore[] }) {
  return (
    <ul className="divide-border divide-y">
      {categories.map((c) => {
        const tone = toneForNormalized(c.normalized);
        const pct = Math.round(c.normalized * 100);
        return (
          <li key={c.category} className="py-4 first:pt-0 last:pb-0">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm font-medium">
                {CATEGORY_LABELS[c.category]}
              </span>
              <span className={cn("text-sm font-semibold tabular-nums", TONE_TEXT[tone])}>
                {c.points}
                <span className="text-muted-foreground font-normal">
                  {" "}
                  / {c.maxPoints}
                </span>
              </span>
            </div>
            <div
              className="bg-muted mt-2 h-1.5 w-full overflow-hidden rounded-full"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${CATEGORY_LABELS[c.category]} score`}
            >
              <div
                className={cn("h-full rounded-full transition-all", TONE_BAR[tone])}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
              {c.explanation}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
