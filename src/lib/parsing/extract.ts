/**
 * Structured content extraction (pure).
 *
 * Given normalized lines + detected sections, pull out the resume's content.
 * Everything is best-effort and carries a confidence; we NEVER invent values —
 * anything we can't find is returned as null/"missing" so the UI can flag it.
 */

import type {
  ContactInfo,
  DetectedSection,
  EducationEntry,
  ExperienceEntry,
  ExtractedContent,
  ExtractedField,
  ProjectEntry,
  ResumeSectionKey,
} from "@/types/analysis";
import { preambleLines, sectionBodyLines } from "@/lib/parsing/sections";

/* --------------------------------- patterns -------------------------------- */

export const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;
export const LINKEDIN_RE =
  /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in|pub)\/[A-Za-z0-9\-_%.]+/i;
export const GITHUB_RE =
  /(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9\-_]+/i;
export const URL_RE =
  /(?:https?:\/\/)?(?:www\.)?[A-Za-z0-9-]+\.[A-Za-z]{2,}(?:\/[^\s)]*)?/i;
export const LOCATION_RE =
  /\b([A-Z][a-zA-Z.'-]+(?:\s[A-Z][a-zA-Z.'-]+){0,2}),\s*([A-Z]{2}|[A-Z][a-zA-Z]+)\b/;

const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";
const DATE_TOKEN = `(?:${MONTH}\\s*)?\\d{4}|\\d{1,2}/\\d{4}`;
export const DATE_RANGE_RE = new RegExp(
  `(${DATE_TOKEN})\\s*(?:-|to|until)\\s*(present|current|ongoing|${DATE_TOKEN})`,
  "i",
);

const DEGREE_RE =
  /\b(ph\.?d|doctorate|m\.?s\.?c?|m\.?tech|m\.?b\.?a|master'?s?|b\.?s\.?c?|b\.?tech|b\.?e\.?|b\.?a\.?|bachelor'?s?|associate'?s?|diploma|higher secondary|hsc|ssc)\b/i;
const INSTITUTION_RE = /\b(university|college|institute|school|academy|polytechnic)\b/i;

/* --------------------------------- helpers --------------------------------- */

function field<T = string>(
  value: T | null,
  confidence: ExtractedField<T>["confidence"],
): ExtractedField<T> {
  return value == null ? { value: null, confidence: "missing" } : { value, confidence };
}

function isBullet(line: string): boolean {
  return /^[•\-*]\s?/.test(line);
}

function stripBullet(line: string): string {
  return line.replace(/^[•\-*]\s?/, "").trim();
}

/** Raw slice of a section's body including blank separator lines. */
function rawSectionSlice(
  lines: string[],
  sections: DetectedSection[],
  canonical: ResumeSectionKey,
): string[] {
  const out: string[] = [];
  for (const s of sections) {
    if (s.canonical !== canonical) continue;
    for (let i = s.startLine + 1; i <= s.endLine; i++) {
      if (lines[i] !== undefined) out.push(lines[i]);
    }
    out.push(""); // separate multiple sections of the same kind
  }
  return out;
}

export function findPhone(text: string): string | null {
  const candidates = text.match(/[+(]?\d[\d\s().\-]{7,}\d/g);
  if (!candidates) return null;
  for (const c of candidates) {
    const digits = c.replace(/\D/g, "");
    if (digits.length >= 10 && digits.length <= 15) return c.trim();
  }
  return null;
}

/* --------------------------------- contact --------------------------------- */

export function extractContact(
  lines: string[],
  sections: DetectedSection[],
): ContactInfo {
  const preamble = preambleLines(lines, sections);
  // Contact details usually live in the header; search it first, then whole doc.
  const headerText = preamble.join("\n");
  const fullText = lines.join("\n");

  const email =
    headerText.match(EMAIL_RE)?.[0] ?? fullText.match(EMAIL_RE)?.[0] ?? null;
  const linkedin =
    headerText.match(LINKEDIN_RE)?.[0] ?? fullText.match(LINKEDIN_RE)?.[0] ?? null;
  const github =
    headerText.match(GITHUB_RE)?.[0] ?? fullText.match(GITHUB_RE)?.[0] ?? null;
  const phone = findPhone(headerText) ?? findPhone(fullText);
  const location =
    headerText.match(LOCATION_RE)?.[0] ?? preamble.map((l) => l.match(LOCATION_RE)?.[0]).find(Boolean) ?? null;

  // Website: a URL that isn't the email/linkedin/github.
  let website: string | null = null;
  for (const m of headerText.matchAll(new RegExp(URL_RE, "gi"))) {
    const url = m[0];
    if (/linkedin\.com|github\.com/i.test(url)) continue;
    if (url.includes("@")) continue;
    website = url;
    break;
  }

  // Name: first preamble line that looks like a person's name.
  let name: string | null = null;
  let nameConfidence: ExtractedField<string>["confidence"] = "missing";
  preamble.slice(0, 5).some((line, idx) => {
    if (/[@\d]/.test(line)) return false;
    if (/https?:|www\.|\./.test(line)) return false;
    const words = line.split(/\s+/);
    if (words.length < 2 || words.length > 4) return false;
    const capitalized = words.every((w) => /^[A-Z]/.test(w));
    if (!capitalized) return false;
    name = line;
    nameConfidence = idx === 0 ? "high" : "medium";
    return true;
  });

  return {
    name: name ? { value: name, confidence: nameConfidence } : field<string>(null, "missing"),
    email: field(email, "high"),
    phone: field(phone, "high"),
    location: field(location, "medium"),
    linkedin: field(linkedin, "high"),
    website: field(website, "medium"),
    github: field(github, "high"),
  };
}

/* --------------------------------- summary --------------------------------- */

export function extractSummary(
  lines: string[],
  sections: DetectedSection[],
): ExtractedField<string> {
  const body = sectionBodyLines(lines, sections, "summary");
  if (body.length === 0) return field<string>(null, "missing");
  return field(body.join(" ").trim(), "high");
}

/* ------------------------------- experience -------------------------------- */

interface GroupedEntry {
  header: string[];
  bullets: string[];
}

/**
 * Group a section body into entries by headers vs bullets.
 *
 * Heuristic boundaries for a new entry at a non-bullet line:
 *  - no entry yet;
 *  - the previous line was a bullet (bullets → header means a new entry);
 *  - this line has a date range and the current entry already has one;
 *  - this line has no date but the current entry already has a date and no
 *    bullets (separates consecutive bullet-less entries, e.g. education).
 */
function groupEntries(body: string[]): GroupedEntry[] {
  const entries: GroupedEntry[] = [];
  let current: GroupedEntry | null = null;
  let prevWasBullet = false;

  const currentHasDate = () =>
    !!current && current.header.some((h) => DATE_RANGE_RE.test(h));

  for (const line of body) {
    if (line === "") {
      // Keep prevWasBullet as-is: a bullets → (blank) → header transition still
      // marks a new entry.
      continue;
    }
    if (isBullet(line)) {
      if (!current) {
        current = { header: [], bullets: [] };
        entries.push(current);
      }
      current.bullets.push(stripBullet(line));
      prevWasBullet = true;
      continue;
    }

    const hasDate = DATE_RANGE_RE.test(line);
    const startNew =
      !current ||
      prevWasBullet ||
      (hasDate && currentHasDate()) ||
      (!hasDate && currentHasDate() && current.bullets.length === 0);

    if (startNew) {
      current = { header: [], bullets: [] };
      entries.push(current);
    }
    current!.header.push(line);
    prevWasBullet = false;
  }
  return entries;
}

function parseDates(headerLines: string[]): {
  start: string | null;
  end: string | null;
} {
  for (const line of headerLines) {
    const m = line.match(DATE_RANGE_RE);
    if (m) return { start: m[1] ?? null, end: m[2] ?? null };
  }
  return { start: null, end: null };
}

const TITLE_COMPANY_SEP = /\s*[|,·]\s+|\s+(?:at|@)\s+|\s+-\s+/i;

function splitTitleCompany(line: string): { title: string | null; company: string | null } {
  const withoutDate = line.replace(DATE_RANGE_RE, "").replace(/[|,-]\s*$/, "").trim();
  const parts = withoutDate
    .split(TITLE_COMPANY_SEP)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) return { title: parts[0], company: parts[1] };
  if (parts.length === 1) return { title: parts[0], company: null };
  return { title: null, company: null };
}

export function extractExperience(
  lines: string[],
  sections: DetectedSection[],
): ExperienceEntry[] {
  const body = rawSectionSlice(lines, sections, "experience");
  const groups = groupEntries(body).filter(
    (g) => g.header.length > 0 || g.bullets.length > 0,
  );

  return groups.map((g) => {
    const headerLine = g.header[0] ?? "";
    const { title, company } = splitTitleCompany(headerLine);
    const { start, end } = parseDates(g.header);
    return {
      title,
      company: company ?? g.header[1] ?? null,
      startDate: start,
      endDate: end,
      bullets: g.bullets,
    };
  });
}

/* ---------------------------------- skills --------------------------------- */

export function extractSkills(
  lines: string[],
  sections: DetectedSection[],
): string[] {
  const body = sectionBodyLines(lines, sections, "skills");
  const skills = new Set<string>();
  for (const line of body) {
    // Drop a leading "Category:" label.
    const afterColon = line.includes(":") ? line.slice(line.indexOf(":") + 1) : line;
    const tokens = afterColon
      .split(/[,•|;/]|\s{2,}/)
      .map((t) => stripBullet(t).trim())
      .filter((t) => t.length > 0 && t.length <= 40 && !/[.!?]$/.test(t));
    for (const t of tokens) skills.add(t);
  }
  return [...skills];
}

/* --------------------------------- projects -------------------------------- */

export function extractProjects(
  lines: string[],
  sections: DetectedSection[],
): ProjectEntry[] {
  const body = rawSectionSlice(lines, sections, "projects");
  const groups = groupEntries(body).filter(
    (g) => g.header.length > 0 || g.bullets.length > 0,
  );
  return groups.map((g) => ({
    name: g.header[0] ? splitTitleCompany(g.header[0]).title : null,
    description: g.header[1] ?? null,
    bullets: g.bullets,
  }));
}

/* -------------------------------- education -------------------------------- */

export function extractEducation(
  lines: string[],
  sections: DetectedSection[],
): EducationEntry[] {
  const body = rawSectionSlice(lines, sections, "education");
  const groups = groupEntries(body).filter(
    (g) => g.header.length > 0 || g.bullets.length > 0,
  );

  return groups.map((g) => {
    const text = g.header.join(" ");
    const degreeMatch = text.match(DEGREE_RE)?.[0] ?? null;
    const institution =
      g.header.find((l) => INSTITUTION_RE.test(l)) ?? null;
    const { start, end } = parseDates(g.header);
    return {
      institution,
      degree: degreeMatch,
      startDate: start,
      endDate: end,
    };
  });
}

/* ------------------------------ certifications ------------------------------ */

export function extractCertifications(
  lines: string[],
  sections: DetectedSection[],
): string[] {
  const certs: string[] = [];
  for (const line of sectionBodyLines(lines, sections, "certifications")) {
    const value = stripBullet(line).trim();
    if (value) certs.push(value);
  }
  return certs;
}

/* ---------------------------------- main ----------------------------------- */

export function extractContent(
  lines: string[],
  sections: DetectedSection[],
): ExtractedContent {
  return {
    contact: extractContact(lines, sections),
    summary: extractSummary(lines, sections),
    experience: extractExperience(lines, sections),
    skills: extractSkills(lines, sections),
    projects: extractProjects(lines, sections),
    education: extractEducation(lines, sections),
    certifications: extractCertifications(lines, sections),
  };
}
