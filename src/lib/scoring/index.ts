/**
 * Deterministic scoring engine (Phase 4) — public entry point.
 *
 * Runs each category analyzer, applies the configurable weights, and assembles a
 * transparent {@link ScoreResult}: per-category scores with explanations, plus
 * aggregated strengths, severity-ranked issues, and prioritized recommendations.
 *
 * Pure and AI-free: the same input always yields the same score. The result is
 * NOT a prediction of interview or hiring probability.
 */

import type {
  CategoryScore,
  Issue,
  ParsedResume,
  Recommendation,
  ScoreResult,
  Strength,
} from "@/types/analysis";
import {
  CATEGORY_WEIGHTS,
  SCORING_CATEGORIES,
  getScoreBand,
  type ScoringCategory,
} from "@/lib/config/scoring-weights";
import type { CategoryEvaluation } from "@/lib/scoring/evaluation";
import {
  evaluateAchievements,
  evaluateAtsReadability,
  evaluateContact,
  evaluateEducation,
  evaluateExperience,
  evaluateProjects,
  evaluateSkills,
  evaluateStructure,
  evaluateSummary,
} from "@/lib/scoring/categories";

const ANALYZERS: Record<ScoringCategory, (p: ParsedResume) => CategoryEvaluation> =
  {
    contact: evaluateContact,
    structure: evaluateStructure,
    atsReadability: evaluateAtsReadability,
    summary: evaluateSummary,
    experience: evaluateExperience,
    skills: evaluateSkills,
    projects: evaluateProjects,
    education: evaluateEducation,
    achievements: evaluateAchievements,
  };

const SEVERITY_ORDER = { critical: 0, warning: 1, suggestion: 2 } as const;

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function buildAssessment(
  overall: number,
  label: string,
  issues: Issue[],
): string {
  const criticalCount = issues.filter((i) => i.severity === "critical").length;
  const base = `Your resume scored ${overall}/100 (${label}).`;
  if (criticalCount > 0) {
    return `${base} Start with the ${criticalCount} critical issue${
      criticalCount > 1 ? "s" : ""
    } below — they have the largest impact on your score.`;
  }
  if (overall >= 75) {
    return `${base} It's in good shape — the suggestions below will help you polish it further.`;
  }
  return `${base} Work through the prioritized recommendations below to strengthen it before you apply.`;
}

export function scoreResume(parsed: ParsedResume): ScoreResult {
  const categories: CategoryScore[] = [];
  const strengths: Strength[] = [];
  const issues: Issue[] = [];
  const recommendations: Recommendation[] = [];
  let totalPoints = 0;

  for (const category of SCORING_CATEGORIES) {
    const evaluation = ANALYZERS[category](parsed);
    const maxPoints = CATEGORY_WEIGHTS[category];
    const points = evaluation.normalized * maxPoints;
    totalPoints += points;

    categories.push({
      category,
      normalized: round1(evaluation.normalized * 100) / 100,
      points: round1(points),
      maxPoints,
      explanation: evaluation.explanation,
    });

    for (const s of evaluation.strengths) strengths.push({ ...s, category });
    evaluation.issues.forEach((issue, i) =>
      issues.push({ ...issue, category, id: `${category}-issue-${i}` }),
    );
    evaluation.recommendations.forEach((rec, i) =>
      recommendations.push({ ...rec, category, id: `${category}-rec-${i}` }),
    );
  }

  const overall = Math.round(totalPoints);
  const band = getScoreBand(overall);

  issues.sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
  );
  // Most impactful recommendations first (by category weight).
  recommendations.sort(
    (a, b) => CATEGORY_WEIGHTS[b.category] - CATEGORY_WEIGHTS[a.category],
  );

  return {
    overall,
    bandLabel: band.label,
    assessment: buildAssessment(overall, band.label, issues),
    categories,
    strengths,
    issues,
    recommendations,
  };
}
