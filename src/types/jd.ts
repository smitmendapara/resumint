/**
 * Job-description matching types (Phase 10). Kept separate from the resume
 * score — this is a distinct relevance check, not part of the 0–100 score.
 */

export type JdSkillStatus = "matched" | "partial" | "missing";

export interface JdSkill {
  name: string;
  status: JdSkillStatus;
}

export interface JdMatchResult {
  /** 0–100 relevance score (matched fully, partial counts half). */
  score: number;
  /** Skills the resume clearly demonstrates (in the skills list). */
  matched: string[];
  /** Mentioned in experience/projects but not in the skills section. */
  partial: string[];
  /** Not found anywhere in the resume. */
  missing: string[];
  /** Total distinct JD skills detected. */
  totalKeywords: number;
  recommendations: string[];
  /** Optional note about years-of-experience requirements. */
  experienceNote?: string;
}
