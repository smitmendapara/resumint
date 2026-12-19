/**
 * Test-only helper: build a ParsedResume from plain text by running the pure
 * parsing pipeline (no PDF). Lets scoring tests use realistic inputs quickly.
 */

import type { ParsedResume } from "@/types/analysis";
import { normalizeText, meaningfulCharCount } from "@/lib/parsing/normalize";
import { detectSections } from "@/lib/parsing/sections";
import { extractContent } from "@/lib/parsing/extract";
import { computeAtsSignals } from "@/lib/parsing/ats";
import { inferProfile } from "@/lib/parsing/profile";

export function buildParsedFromText(raw: string): ParsedResume {
  const { lines, text } = normalizeText(raw.split("\n"));
  const sections = detectSections(lines);
  const content = extractContent(lines, sections);
  const charCount = meaningfulCharCount([raw]);
  const ats = computeAtsSignals({
    pages: [raw],
    items: [[]],
    pageWidths: [612],
    sections,
    charCount,
    pageCount: 1,
  });
  const profile = inferProfile(content);

  return {
    rawText: raw,
    normalizedText: text,
    meta: {
      pageCount: 1,
      wordCount: text.split(/\s+/).filter(Boolean).length,
      charCount,
    },
    sections,
    content,
    ats,
    profile,
  };
}
