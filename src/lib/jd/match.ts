/**
 * Job-description matching engine (Phase 10, pure).
 *
 * Compares a pasted job description against the resume's extracted content and
 * returns a relevance score with matched / partial / missing skills. Runs
 * client-side, so the JD never leaves the browser. Deterministic and separate
 * from the resume score.
 */

import type { ExtractedContent } from "@/types/analysis";
import type { JdMatchResult } from "@/types/jd";
import { SKILL_LEXICON } from "@/lib/jd/skill-lexicon";

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Whether `haystack` (lower-cased) contains `term` as a standalone token. */
function containsTerm(haystack: string, term: string): boolean {
  const esc = escapeRegExp(term.toLowerCase());
  // Boundary chars: letters, digits, +, #, - (NOT ".", so a trailing period
  // ends a token while "Node.js"/".NET" still match via the term's own dot).
  const re = new RegExp(`(^|[^a-z0-9+#\\-])${esc}([^a-z0-9+#\\-]|$)`);
  return re.test(haystack);
}

function buildSkillsText(content: ExtractedContent): string {
  return content.skills.join(" | ").toLowerCase();
}

function buildCorpus(content: ExtractedContent): string {
  const parts: string[] = [];
  if (content.summary.value) parts.push(content.summary.value);
  parts.push(...content.skills);
  for (const e of content.experience) {
    if (e.title) parts.push(e.title);
    if (e.company) parts.push(e.company);
    parts.push(...e.bullets);
  }
  for (const p of content.projects) {
    if (p.name) parts.push(p.name);
    if (p.description) parts.push(p.description);
    parts.push(...p.bullets);
  }
  for (const ed of content.education) {
    if (ed.degree) parts.push(ed.degree);
    if (ed.institution) parts.push(ed.institution);
  }
  parts.push(...content.certifications);
  return parts.join(" \n ").toLowerCase();
}

function resumeYears(content: ExtractedContent): number {
  let years = 0;
  for (const e of content.experience) {
    const start = e.startDate?.match(/\d{4}/)?.[0];
    const end = e.endDate?.match(/\d{4}/)?.[0];
    if (start && end && Number(end) >= Number(start)) {
      years += Number(end) - Number(start);
    }
  }
  return years;
}

function requiredYears(jdLower: string): number | null {
  let max: number | null = null;
  for (const m of jdLower.matchAll(/(\d+)\+?\s*years?/g)) {
    const n = Number(m[1]);
    if (!Number.isNaN(n)) max = Math.max(max ?? 0, n);
  }
  return max;
}

const MAX_LIST = 10;

export function matchJobDescription(
  jdText: string,
  content: ExtractedContent,
): JdMatchResult {
  const jdLower = jdText.toLowerCase();
  const skillsText = buildSkillsText(content);
  const corpus = buildCorpus(content);

  const matched: string[] = [];
  const partial: string[] = [];
  const missing: string[] = [];

  for (const entry of SKILL_LEXICON) {
    const terms = [entry.name, ...(entry.aliases ?? [])];
    const inJd = terms.some((t) => containsTerm(jdLower, t));
    if (!inJd) continue;

    const inSkills = terms.some((t) => containsTerm(skillsText, t));
    const inCorpus = terms.some((t) => containsTerm(corpus, t));

    if (inSkills) matched.push(entry.name);
    else if (inCorpus) partial.push(entry.name);
    else missing.push(entry.name);
  }

  const total = matched.length + partial.length + missing.length;
  const score =
    total === 0
      ? 0
      : Math.round((100 * (matched.length + 0.5 * partial.length)) / total);

  const recommendations: string[] = [];
  if (total === 0) {
    recommendations.push(
      "We couldn't detect specific, recognizable skills in this job description. Try pasting the full posting, including the requirements and responsibilities.",
    );
  } else {
    if (missing.length > 0) {
      recommendations.push(
        `The job asks for ${missing.length} skill(s) your resume doesn't mention: ${missing
          .slice(0, MAX_LIST)
          .join(", ")}${missing.length > MAX_LIST ? "…" : ""}. Add the ones you genuinely have.`,
      );
    }
    if (partial.length > 0) {
      recommendations.push(
        `You demonstrate ${partial
          .slice(0, MAX_LIST)
          .join(", ")} in your experience but don't list them in your Skills section — add them so ATS keyword-matching catches them.`,
      );
    }
    if (score >= 80) {
      recommendations.push(
        "Strong match — your resume already covers most of the skills this role is looking for.",
      );
    } else if (score >= 50) {
      recommendations.push(
        "Moderate match — close a few of the gaps above to improve your relevance for this role.",
      );
    } else {
      recommendations.push(
        "Low match — this role emphasizes skills your resume doesn't surface. Tailor it (honestly) before applying.",
      );
    }
  }

  const req = requiredYears(jdLower);
  let experienceNote: string | undefined;
  if (req != null) {
    const have = resumeYears(content);
    experienceNote =
      have >= req
        ? `This role asks for ${req}+ years of experience; your resume shows roughly ${have}, which appears to meet it.`
        : `This role asks for ${req}+ years of experience; your resume shows roughly ${have} year(s) from dated roles — highlight relevant experience if you have more.`;
  }

  return {
    score,
    matched,
    partial,
    missing,
    totalKeywords: total,
    recommendations,
    experienceNote,
  };
}
