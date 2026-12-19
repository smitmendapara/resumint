/**
 * Staged analysis pipeline (Phase 5).
 *
 * Drives the real parsing + scoring steps and yields a progress event as each
 * actual stage completes — so the UI progress reflects genuine work, never a
 * timer. The heavy lifting stays in the pure `lib/parsing` + `lib/scoring`
 * modules; this only orchestrates and reports.
 *
 * NOTE: mirrors `parseResume`'s pipeline but at a finer granularity so each
 * SCAN_STAGE maps to observable progress. Keep the two in sync.
 */

import type {
  AnalysisResult,
  ExtractedContent,
  ParsedResume,
} from "@/types/analysis";
import { ParseError } from "@/types/analysis";
import type { ScanEvent } from "@/types/scan";
import {
  SCAN_STAGES,
  MIN_TEXT_CHARS,
  ENGINE_VERSION,
} from "@/lib/config/constants";
import type { ScanStageId } from "@/lib/config/constants";
import type { AnalysisStore } from "@/lib/store/types";
import { sha256Hex } from "@/lib/hash";

import { loadPdf } from "@/lib/parsing/pdf";
import { normalizeText, meaningfulCharCount } from "@/lib/parsing/normalize";
import { detectSections } from "@/lib/parsing/sections";
import {
  extractContact,
  extractSummary,
  extractExperience,
  extractSkills,
  extractProjects,
  extractEducation,
  extractCertifications,
} from "@/lib/parsing/extract";
import { computeAtsSignals } from "@/lib/parsing/ats";
import { inferProfile } from "@/lib/parsing/profile";
import { scoreResume } from "@/lib/scoring";

const TOTAL = SCAN_STAGES.length;
const STAGE_INDEX = new Map<ScanStageId, number>(
  SCAN_STAGES.map((s, i) => [s.id, i]),
);

function stageEvent(id: ScanStageId): ScanEvent {
  return { type: "stage", stageId: id, index: STAGE_INDEX.get(id)!, total: TOTAL };
}

function toScanError(err: unknown): { code: string; message: string } {
  if (err instanceof ParseError) {
    return { code: err.code, message: err.message };
  }
  return {
    code: "UNEXPECTED",
    message:
      "Something went wrong while analyzing your resume. Please try again.",
  };
}

/**
 * Yields progress/stage events and finally a `done` (or `error`) event.
 * The caller (route handler) serializes each event to the SSE stream.
 */
export async function* runAnalysis(
  bytes: Uint8Array,
): AsyncGenerator<ScanEvent> {
  try {
    yield stageEvent("upload");

    const loaded = await loadPdf(bytes);
    const charCount = meaningfulCharCount(loaded.pages);
    if (charCount < MIN_TEXT_CHARS) {
      throw new ParseError(
        "IMAGE_ONLY",
        "We couldn't extract enough text from this PDF. It looks like a scanned or image-only document. OCR isn't supported yet — please upload a text-based PDF.",
      );
    }
    yield stageEvent("extract");

    const { lines, text } = normalizeText(loaded.pages);
    const sections = detectSections(lines);
    yield stageEvent("sections");

    const contact = extractContact(lines, sections);
    const summary = extractSummary(lines, sections);
    yield stageEvent("contact");

    const experience = extractExperience(lines, sections);
    const certifications = extractCertifications(lines, sections);
    yield stageEvent("experience");

    const skills = extractSkills(lines, sections);
    yield stageEvent("skills");

    const projects = extractProjects(lines, sections);
    const education = extractEducation(lines, sections);
    yield stageEvent("projects-education");

    const content: ExtractedContent = {
      contact,
      summary,
      experience,
      skills,
      projects,
      education,
      certifications,
    };

    const ats = computeAtsSignals({
      pages: loaded.pages,
      items: loaded.items,
      pageWidths: loaded.pageWidths,
      sections,
      charCount,
      pageCount: loaded.pageCount,
    });
    const profile = inferProfile(content);

    const parsed: ParsedResume = {
      rawText: loaded.pages.join("\n"),
      normalizedText: text,
      meta: {
        pageCount: loaded.pageCount,
        wordCount: text.split(/\s+/).filter(Boolean).length,
        charCount,
      },
      sections,
      content,
      ats,
      profile,
    };

    const score = scoreResume(parsed);
    yield stageEvent("score");
    yield stageEvent("recommendations");

    const result: AnalysisResult = {
      score,
      content,
      ats,
      meta: parsed.meta,
      profile,
      analyzedAt: new Date().toISOString(),
    };
    yield { type: "done", result };
  } catch (err) {
    const { code, message } = toScanError(err);
    yield { type: "error", code, message };
  }
}

/**
 * Cache-aware analysis (Phase 9).
 *
 * Computes a content hash, returns a cached result instantly on a hit, otherwise
 * runs the full analysis and stores the result. Cache reads/writes are
 * best-effort — a store failure never breaks analysis.
 */
export async function* runAnalysisWithCache(
  bytes: Uint8Array,
  store: AnalysisStore,
): AsyncGenerator<ScanEvent> {
  const hash = sha256Hex(bytes);

  try {
    const cached = await store.get(hash, ENGINE_VERSION);
    if (cached) {
      yield { type: "done", result: { ...cached, cached: true } };
      return;
    }
  } catch {
    // Cache read failed — fall through to a fresh analysis.
  }

  for await (const event of runAnalysis(bytes)) {
    if (event.type === "done") {
      try {
        await store.put(hash, ENGINE_VERSION, event.result);
      } catch {
        // Best-effort: don't fail the response if persistence fails.
      }
    }
    yield event;
  }
}
