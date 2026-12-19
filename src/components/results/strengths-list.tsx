import { CheckCircle2 } from "lucide-react";
import type { Strength } from "@/types/analysis";

export function StrengthsList({ strengths }: { strengths: Strength[] }) {
  if (strengths.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No standout strengths were detected yet — the recommendations below will
        help you build them.
      </p>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {strengths.map((s, i) => (
        <li
          key={`${s.category}-${i}`}
          className="border-border bg-card flex gap-3 rounded-xl border p-4"
        >
          <CheckCircle2 className="text-success mt-0.5 size-5 shrink-0" aria-hidden />
          <div className="space-y-0.5">
            <p className="text-sm font-medium">{s.title}</p>
            <p className="text-muted-foreground text-sm">{s.detail}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
