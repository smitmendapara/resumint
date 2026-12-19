/**
 * Configurable scoring weights for the deterministic scoring engine.
 *
 * The scoring engine (Phase 4) is intentionally rule-based and transparent — it
 * does NOT use AI to produce the score. Each category is scored independently on
 * a 0–1 scale and then multiplied by its weight below; the weights sum to 100.
 *
 * Keeping the weights here (rather than hard-coded inside each analyzer) makes
 * the engine configurable and independently testable.
 */

export const SCORING_CATEGORIES = [
  "contact",
  "structure",
  "atsReadability",
  "summary",
  "experience",
  "skills",
  "projects",
  "education",
  "achievements",
] as const;

export type ScoringCategory = (typeof SCORING_CATEGORIES)[number];

/** Human-readable labels for each scoring category. */
export const CATEGORY_LABELS: Record<ScoringCategory, string> = {
  contact: "Contact Information",
  structure: "Resume Structure",
  atsReadability: "ATS Readability",
  summary: "Professional Summary",
  experience: "Work Experience",
  skills: "Technical & Professional Skills",
  projects: "Projects",
  education: "Education",
  achievements: "Achievements & Certifications",
};

/** Points allocated to each category. Must sum to 100. */
export const CATEGORY_WEIGHTS: Record<ScoringCategory, number> = {
  contact: 5,
  structure: 10,
  atsReadability: 15,
  summary: 10,
  experience: 25,
  skills: 15,
  projects: 10,
  education: 5,
  achievements: 5,
};

export const TOTAL_POSSIBLE_SCORE = 100;

/**
 * Score bands (labels). These are product labels, not validated hiring
 * benchmarks, and must never be presented as a prediction of interview or
 * hiring probability.
 */
export const SCORE_BANDS = [
  { min: 90, max: 100, label: "Excellent", tone: "success" },
  { min: 75, max: 89, label: "Good", tone: "success" },
  { min: 60, max: 74, label: "Needs Improvement", tone: "warning" },
  { min: 40, max: 59, label: "Weak", tone: "warning" },
  { min: 0, max: 39, label: "Poor", tone: "destructive" },
] as const;

export type ScoreBand = (typeof SCORE_BANDS)[number];

/** Validate at module load that weights are internally consistent. */
const weightSum = Object.values(CATEGORY_WEIGHTS).reduce((a, b) => a + b, 0);
if (weightSum !== TOTAL_POSSIBLE_SCORE) {
  throw new Error(
    `Scoring weights must sum to ${TOTAL_POSSIBLE_SCORE}, got ${weightSum}.`,
  );
}

/** Resolve a 0–100 score to its band label. */
export function getScoreBand(score: number): ScoreBand {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const band = SCORE_BANDS.find((b) => clamped >= b.min && clamped <= b.max);
  // The bands cover 0–100 exhaustively, so this is always defined.
  return band ?? SCORE_BANDS[SCORE_BANDS.length - 1];
}
