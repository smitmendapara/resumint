/**
 * Candidate profile inference (pure).
 *
 * Distinguishes freshers from experienced candidates so the scoring engine can
 * avoid penalizing a fresher for lacking years of professional experience.
 * Deterministic — does not depend on the current date.
 */

import type { CandidateProfile, ExtractedContent } from "@/types/analysis";

function yearOf(token: string | null): number | null {
  const m = token?.match(/\d{4}/);
  return m ? Number(m[0]) : null;
}

export function inferProfile(content: ExtractedContent): CandidateProfile {
  const roles = content.experience.filter(
    (e) => e.startDate || e.title || e.bullets.length > 0,
  );
  const internCount = roles.filter((e) =>
    /\bintern(ship)?\b/i.test(e.title ?? ""),
  ).length;
  const nonIntern = roles.length - internCount;

  let totalYears = 0;
  for (const e of roles) {
    const start = yearOf(e.startDate);
    const end = yearOf(e.endDate);
    if (start && end && end >= start) totalYears += end - start;
  }

  const hasEducation = content.education.length > 0;

  if (nonIntern >= 2 || totalYears >= 2) return "experienced";
  if (hasEducation && nonIntern === 0) return "fresher";
  if (nonIntern >= 1) return "experienced";
  if (hasEducation) return "fresher";
  return "unknown";
}
