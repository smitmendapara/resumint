/**
 * PDF parsing & content extraction (Phase 3) — public entry point.
 *
 * Orchestrates: load PDF → detect image-only → normalize → sections → content →
 * ATS signals → profile. Throws a typed {@link ParseError} for every failure
 * mode so the API layer (Phase 5) can surface friendly messages.
 *
 * Pure interpretation (normalize/sections/extract/ats/profile) has no PDF or UI
 * dependency and is unit-tested independently.
 */

import type { ParsedResume } from "@/types/analysis";
import { ParseError } from "@/types/analysis";
import { loadPdf } from "@/lib/parsing/pdf";
import { normalizeText, meaningfulCharCount } from "@/lib/parsing/normalize";
import { detectSections } from "@/lib/parsing/sections";
import { extractContent } from "@/lib/parsing/extract";
import { computeAtsSignals } from "@/lib/parsing/ats";
import { inferProfile } from "@/lib/parsing/profile";
import { MIN_TEXT_CHARS } from "@/lib/config/constants";

export async function parseResume(bytes: Uint8Array): Promise<ParsedResume> {
  const loaded = await loadPdf(bytes);

  const charCount = meaningfulCharCount(loaded.pages);
  if (charCount < MIN_TEXT_CHARS) {
    throw new ParseError(
      "IMAGE_ONLY",
      "We couldn't extract enough text from this PDF. It looks like a scanned or image-only document. OCR isn't supported yet — please upload a text-based PDF.",
    );
  }

  const { lines, text } = normalizeText(loaded.pages);
  const sections = detectSections(lines);
  const content = extractContent(lines, sections);

  const ats = computeAtsSignals({
    pages: loaded.pages,
    items: loaded.items,
    pageWidths: loaded.pageWidths,
    sections,
    charCount,
    pageCount: loaded.pageCount,
  });

  const profile = inferProfile(content);

  const wordCount = text.split(/\s+/).filter(Boolean).length;

  return {
    rawText: loaded.pages.join("\n"),
    normalizedText: text,
    meta: {
      pageCount: loaded.pageCount,
      wordCount,
      charCount,
    },
    sections,
    content,
    ats,
    profile,
  };
}

export { ParseError } from "@/types/analysis";
