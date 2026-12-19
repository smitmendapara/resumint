/**
 * Application-wide constants.
 *
 * These are intentionally centralized so that limits and copy can be adjusted
 * in a single place and shared between the client and server (both must agree
 * on validation rules — see Phase 2).
 */

export const APP_NAME = "Resumently";

export const APP_DESCRIPTION =
  "Get a detailed resume analysis, identify improvement opportunities, and make your resume stronger before applying for your next opportunity.";

/** Maximum accepted upload size in bytes (5 MB). */
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export const MAX_FILE_SIZE_LABEL = "5 MB";

/** The only MIME type we accept for uploads. */
export const ACCEPTED_MIME_TYPES = ["application/pdf"] as const;

/** The only file extension we accept (lower-cased, with leading dot). */
export const ACCEPTED_EXTENSIONS = [".pdf"] as const;

/** `accept` attribute value for the native file input. */
export const FILE_INPUT_ACCEPT = "application/pdf,.pdf";

/** Maximum number of pages we will attempt to parse (defensive limit). */
export const MAX_PDF_PAGES = 15;

/**
 * Minimum meaningful (non-whitespace) characters we expect from a real,
 * text-based resume. Below this we treat the PDF as scanned/image-only.
 */
export const MIN_TEXT_CHARS = 80;

/**
 * Ordered scanning stages surfaced to the user during analysis.
 *
 * IMPORTANT: progress reported to the UI must reflect these real stages as the
 * backend actually completes them — never a timer-driven fake progress bar.
 * (Wired up in Phase 5.)
 */
export const SCAN_STAGES = [
  { id: "upload", label: "Uploading resume" },
  { id: "extract", label: "Extracting PDF text" },
  { id: "sections", label: "Identifying resume sections" },
  { id: "contact", label: "Analyzing contact information" },
  { id: "experience", label: "Evaluating experience and achievements" },
  { id: "skills", label: "Checking skills and keywords" },
  { id: "projects-education", label: "Evaluating projects and education" },
  { id: "score", label: "Calculating resume score" },
  { id: "recommendations", label: "Preparing recommendations" },
] as const;

export type ScanStageId = (typeof SCAN_STAGES)[number]["id"];

export const LINKS = {
  privacy: "/privacy",
} as const;

/**
 * Version of the parsing + scoring engine. Bump this whenever the output of
 * parsing/scoring changes, so cached analyses from an older engine are treated
 * as a cache miss and re-computed (avoids serving stale scores). See Phase 9.
 */
export const ENGINE_VERSION = "1";

/** Cached analyses are deleted this many days after they were last accessed. */
export const CACHE_RETENTION_DAYS = 90;
