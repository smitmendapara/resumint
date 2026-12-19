import type { IssueSeverity } from "@/types/analysis";

export type Tone = "success" | "warning" | "destructive";

/** Map a 0–1 category score to a color tone. */
export function toneForNormalized(n: number): Tone {
  if (n >= 0.75) return "success";
  if (n >= 0.5) return "warning";
  return "destructive";
}

export const TONE_TEXT: Record<Tone, string> = {
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
};

export const TONE_STROKE: Record<Tone, string> = {
  success: "stroke-success",
  warning: "stroke-warning",
  destructive: "stroke-destructive",
};

export const TONE_BAR: Record<Tone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
};

export interface SeverityStyle {
  label: string;
  badge: string;
  icon: string;
}

export const SEVERITY_STYLES: Record<IssueSeverity, SeverityStyle> = {
  critical: {
    label: "Critical",
    badge: "bg-destructive/10 text-destructive border-destructive/20",
    icon: "text-destructive",
  },
  warning: {
    label: "Warning",
    badge: "bg-warning/10 text-warning border-warning/20",
    icon: "text-warning",
  },
  suggestion: {
    label: "Suggestion",
    badge: "bg-info/10 text-info border-info/20",
    icon: "text-info",
  },
};
