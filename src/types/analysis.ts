/**
 * Core domain types for the resume scanner.
 *
 * Data flow:
 *   PDF bytes
 *     → (Phase 3) ParsedResume   — raw text + page/section info + extraction
 *     → (Phase 4) ScoreResult    — deterministic category scores + findings
 *     → (Phase 5) AnalysisResult — combined payload returned to the UI
 *
 * Keeping these shapes stable lets parsing, scoring, and UI evolve independently.
 */

import type { ScoringCategory } from "@/lib/config/scoring-weights";

/* -------------------------------------------------------------------------- */
/* Shared                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Candidate profile. Scoring must not penalize a fresher for lacking years of
 * professional experience the way it would an experienced candidate.
 */
export type CandidateProfile = "fresher" | "experienced" | "unknown";

/**
 * Confidence that a piece of information was correctly extracted. The UI must
 * clearly flag anything not confidently extracted and never invent details.
 */
export type ExtractionConfidence = "high" | "medium" | "low" | "missing";

export interface ExtractedField<T> {
  value: T | null;
  confidence: ExtractionConfidence;
}

/* -------------------------------------------------------------------------- */
/* Parsing (Phase 3)                                                           */
/* -------------------------------------------------------------------------- */

export interface ContactInfo {
  name: ExtractedField<string>;
  email: ExtractedField<string>;
  phone: ExtractedField<string>;
  location: ExtractedField<string>;
  linkedin: ExtractedField<string>;
  website: ExtractedField<string>;
  github: ExtractedField<string>;
}

export interface ExperienceEntry {
  title: string | null;
  company: string | null;
  startDate: string | null;
  endDate: string | null;
  bullets: string[];
}

export interface ProjectEntry {
  name: string | null;
  description: string | null;
  bullets: string[];
}

export interface EducationEntry {
  institution: string | null;
  degree: string | null;
  startDate: string | null;
  endDate: string | null;
}

export interface ExtractedContent {
  contact: ContactInfo;
  summary: ExtractedField<string>;
  experience: ExperienceEntry[];
  skills: string[];
  projects: ProjectEntry[];
  education: EducationEntry[];
  certifications: string[];
}

/** A resume section detected in the document, with the heading as written. */
export interface DetectedSection {
  canonical: ResumeSectionKey;
  headingText: string;
  startLine: number;
  endLine: number;
}

export type ResumeSectionKey =
  | "summary"
  | "experience"
  | "skills"
  | "projects"
  | "education"
  | "certifications"
  | "achievements"
  | "contact"
  | "other";

/** Heuristic signals relevant to ATS compatibility. */
export interface AtsSignals {
  /** Whether usable text could be extracted at all. */
  textExtractable: boolean;
  /** Likely scanned/image-only (insufficient text relative to page count). */
  likelyScanned: boolean;
  /** Detected multi-column / complex layout risk. */
  multiColumnRisk: boolean;
  /** Tables detected that may confuse ATS parsers. */
  tableRisk: boolean;
  /** Count of recognized standard section headings. */
  standardHeadingCount: number;
}

export interface ResumeMeta {
  pageCount: number;
  wordCount: number;
  charCount: number;
}

/** The full result of parsing a PDF (Phase 3). */
export interface ParsedResume {
  rawText: string;
  normalizedText: string;
  meta: ResumeMeta;
  sections: DetectedSection[];
  content: ExtractedContent;
  ats: AtsSignals;
  profile: CandidateProfile;
}

/* -------------------------------------------------------------------------- */
/* Parsing errors                                                              */
/* -------------------------------------------------------------------------- */

export type ParseErrorCode =
  | "EMPTY_PDF"
  | "CORRUPTED_PDF"
  | "PASSWORD_PROTECTED"
  | "IMAGE_ONLY"
  | "EXTRACTION_FAILED"
  | "TOO_MANY_PAGES"
  | "UNSUPPORTED";

export class ParseError extends Error {
  readonly code: ParseErrorCode;
  constructor(code: ParseErrorCode, message: string) {
    super(message);
    this.name = "ParseError";
    this.code = code;
  }
}

/* -------------------------------------------------------------------------- */
/* Scoring (Phase 4)                                                           */
/* -------------------------------------------------------------------------- */

export type IssueSeverity = "critical" | "warning" | "suggestion";

export interface Strength {
  category: ScoringCategory;
  title: string;
  detail: string;
}

export interface Issue {
  id: string;
  category: ScoringCategory;
  severity: IssueSeverity;
  title: string;
  /** Why this matters — required for every issue. */
  why: string;
}

export interface Recommendation {
  id: string;
  category: ScoringCategory;
  /** The underlying issue this addresses. */
  issue: string;
  why: string;
  how: string;
  /** Optional concrete "before → after" example. */
  example?: { before: string; after: string };
}

export interface CategoryScore {
  category: ScoringCategory;
  /** Normalized 0–1 score for the category. */
  normalized: number;
  /** Weighted points earned (0..weight). */
  points: number;
  /** Maximum points available for this category. */
  maxPoints: number;
  /** Plain-language explanation of the score. */
  explanation: string;
}

export interface ScoreResult {
  /** Overall 0–100 score. */
  overall: number;
  bandLabel: string;
  /** Short overall assessment shown at the top of results. */
  assessment: string;
  categories: CategoryScore[];
  strengths: Strength[];
  issues: Issue[];
  recommendations: Recommendation[];
}

/* -------------------------------------------------------------------------- */
/* Combined analysis payload (Phase 5)                                         */
/* -------------------------------------------------------------------------- */

export interface AnalysisResult {
  score: ScoreResult;
  content: ExtractedContent;
  ats: AtsSignals;
  meta: ResumeMeta;
  profile: CandidateProfile;
  /** ISO timestamp the analysis was produced. */
  analyzedAt: string;
  /** True when this result was served from the dedup cache (Phase 9). */
  cached?: boolean;
}
