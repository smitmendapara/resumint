/**
 * Resume section detection (pure).
 *
 * Detects section headings via a synonym map plus a "looks like a heading"
 * heuristic (short, heading-cased, not a sentence). Returns the canonical
 * sections found and where they span, so the content extractor can scope its
 * work and the ATS check can count standard headings.
 */

import type { DetectedSection, ResumeSectionKey } from "@/types/analysis";

/** Canonical section → recognized heading phrases (lower-cased, letters only). */
const SECTION_SYNONYMS: Record<Exclude<ResumeSectionKey, "other">, string[]> = {
  contact: ["contact", "contact information", "contact details"],
  summary: [
    "summary",
    "professional summary",
    "profile",
    "professional profile",
    "objective",
    "career objective",
    "about",
    "about me",
    "overview",
  ],
  experience: [
    "experience",
    "work experience",
    "professional experience",
    "employment",
    "employment history",
    "work history",
    "career history",
    "relevant experience",
  ],
  skills: [
    "skills",
    "technical skills",
    "core skills",
    "core competencies",
    "competencies",
    "technologies",
    "technical expertise",
    "areas of expertise",
    "skills & abilities",
  ],
  projects: [
    "projects",
    "personal projects",
    "academic projects",
    "selected projects",
    "key projects",
    "notable projects",
  ],
  education: [
    "education",
    "academic background",
    "academic qualifications",
    "qualifications",
    "educational qualifications",
  ],
  certifications: [
    "certifications",
    "certification",
    "certificates",
    "licenses",
    "licenses & certifications",
    "courses",
    "training",
  ],
  achievements: [
    "achievements",
    "accomplishments",
    "awards",
    "awards & honors",
    "honors",
    "honours",
    "awards and achievements",
  ],
};

/** Normalize a line to letters/ampersand/space for phrase matching. */
function normalizeHeading(line: string): string {
  return line
    .toLowerCase()
    .replace(/[^a-z& ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Heuristic: does this line look like a section heading (not a sentence)? */
function looksLikeHeading(line: string): boolean {
  const trimmed = line.trim();
  if (trimmed.length === 0 || trimmed.length > 45) return false;

  const words = trimmed.split(/\s+/);
  if (words.length > 6) return false;

  // Sentences / bullets are not headings.
  if (/[.!?,;•]/.test(trimmed)) return false;

  const letters = trimmed.replace(/[^a-zA-Z]/g, "");
  if (letters.length === 0) return false;

  const endsWithColon = trimmed.endsWith(":");
  const upper = (trimmed.match(/[A-Z]/g) ?? []).length;
  const mostlyUpper = upper / letters.length >= 0.6;
  // Title Case: every word starts uppercase.
  const titleCase = words.every((w) => /^[^a-zA-Z]*[A-Z]/.test(w));

  return endsWithColon || mostlyUpper || titleCase;
}

function matchCanonical(normalized: string): ResumeSectionKey | null {
  for (const [canonical, phrases] of Object.entries(SECTION_SYNONYMS)) {
    for (const phrase of phrases) {
      if (
        normalized === phrase ||
        normalized.startsWith(`${phrase} `) ||
        normalized.endsWith(` ${phrase}`)
      ) {
        return canonical as ResumeSectionKey;
      }
    }
  }
  return null;
}

export function detectSections(lines: string[]): DetectedSection[] {
  const headings: Array<{
    canonical: ResumeSectionKey;
    headingText: string;
    startLine: number;
  }> = [];

  lines.forEach((line, index) => {
    if (line === "" || !looksLikeHeading(line)) return;
    const canonical = matchCanonical(normalizeHeading(line));
    if (!canonical) return;
    headings.push({ canonical, headingText: line, startLine: index });
  });

  return headings.map((h, i) => {
    const nextStart =
      i + 1 < headings.length ? headings[i + 1].startLine : lines.length;
    return {
      canonical: h.canonical,
      headingText: h.headingText,
      startLine: h.startLine,
      endLine: nextStart - 1,
    };
  });
}

/** Combined body lines (excluding the heading line) for a canonical section. */
export function sectionBodyLines(
  lines: string[],
  sections: DetectedSection[],
  canonical: ResumeSectionKey,
): string[] {
  const body: string[] = [];
  for (const s of sections) {
    if (s.canonical !== canonical) continue;
    for (let i = s.startLine + 1; i <= s.endLine; i++) {
      if (lines[i] !== undefined && lines[i] !== "") body.push(lines[i]);
    }
  }
  return body;
}

/** Lines appearing before the first detected section (the resume "header"). */
export function preambleLines(
  lines: string[],
  sections: DetectedSection[],
): string[] {
  const firstStart = sections.length ? sections[0].startLine : lines.length;
  return lines.slice(0, firstStart).filter((l) => l !== "");
}
