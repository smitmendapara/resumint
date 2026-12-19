import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ResultsView } from "./results-view";
import type { AnalysisResult } from "@/types/analysis";
import { scoreResume } from "@/lib/scoring";
import { buildParsedFromText } from "@/lib/parsing/__fixtures__/build-parsed";
import {
  SAMPLE_RESUME_TEXT,
  FRESHER_RESUME_TEXT,
} from "@/lib/parsing/__fixtures__/sample-resume";

function analysisFor(text: string): AnalysisResult {
  const parsed = buildParsedFromText(text);
  return {
    score: scoreResume(parsed),
    content: parsed.content,
    ats: parsed.ats,
    meta: parsed.meta,
    profile: parsed.profile,
    analyzedAt: "2026-01-01T00:00:00.000Z",
  };
}

describe("ResultsView renders", () => {
  it("renders the full report without throwing (experienced)", () => {
    const result = analysisFor(SAMPLE_RESUME_TEXT);
    const html = renderToStaticMarkup(
      createElement(ResultsView, { result, onReset: () => {} }),
    );
    expect(html).toContain("Your resume analysis");
    expect(html).toContain(String(result.score.overall));
    // Default tab (Fixes) content is rendered.
    expect(html).toContain("Recommendations");
    // Tab triggers for the lazily-rendered tabs exist.
    expect(html).toContain("Overview");
    expect(html).toContain("Content");
    expect(html).toContain("ATS");
  });

  it("renders for a fresher without throwing", () => {
    const result = analysisFor(FRESHER_RESUME_TEXT);
    const html = renderToStaticMarkup(
      createElement(ResultsView, { result, onReset: () => {} }),
    );
    expect(html).toContain("Your resume analysis");
    // Fresher profile is surfaced.
    expect(html.toLowerCase()).toContain("fresher");
  });
});
