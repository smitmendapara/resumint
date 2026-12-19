/**
 * Internal shape returned by each category analyzer. The orchestrator attaches
 * the category, stable ids, and weighted points.
 */

import type {
  Issue,
  Recommendation,
  Strength,
} from "@/types/analysis";

export interface CategoryEvaluation {
  /** 0..1 normalized score for the category. */
  normalized: number;
  /** Plain-language explanation of the score. */
  explanation: string;
  strengths: Array<Omit<Strength, "category">>;
  issues: Array<Omit<Issue, "category" | "id">>;
  recommendations: Array<Omit<Recommendation, "category" | "id">>;
}

export function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}
