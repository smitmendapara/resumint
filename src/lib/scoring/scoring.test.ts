import { describe, it, expect } from "vitest";
import { scoreResume } from "./index";
import { evaluateExperience, evaluateContact } from "./categories";
import { buildParsedFromText } from "@/lib/parsing/__fixtures__/build-parsed";
import {
  SAMPLE_RESUME_TEXT,
  FRESHER_RESUME_TEXT,
} from "@/lib/parsing/__fixtures__/sample-resume";
import { CATEGORY_WEIGHTS } from "@/lib/config/scoring-weights";

const strong = scoreResume(buildParsedFromText(SAMPLE_RESUME_TEXT));

describe("scoreResume", () => {
  it("produces an overall score in 0–100 with a band label", () => {
    expect(strong.overall).toBeGreaterThanOrEqual(0);
    expect(strong.overall).toBeLessThanOrEqual(100);
    expect(strong.bandLabel).toBeTruthy();
  });

  it("is deterministic", () => {
    const again = scoreResume(buildParsedFromText(SAMPLE_RESUME_TEXT));
    expect(again).toEqual(strong);
  });

  it("returns one category score per weighted category, each within its cap", () => {
    expect(strong.categories).toHaveLength(
      Object.keys(CATEGORY_WEIGHTS).length,
    );
    for (const c of strong.categories) {
      expect(c.points).toBeGreaterThanOrEqual(0);
      expect(c.points).toBeLessThanOrEqual(c.maxPoints);
      expect(c.explanation).toBeTruthy();
    }
  });

  it("scores a strong, quantified resume well", () => {
    expect(strong.overall).toBeGreaterThanOrEqual(70);
    expect(strong.strengths.length).toBeGreaterThan(0);
  });

  it("ranks issues with critical first", () => {
    const severities = strong.issues.map((i) => i.severity);
    const firstSuggestion = severities.indexOf("suggestion");
    const lastCritical = severities.lastIndexOf("critical");
    if (firstSuggestion !== -1 && lastCritical !== -1) {
      expect(lastCritical).toBeLessThan(firstSuggestion);
    }
  });

  it("every issue explains why it matters", () => {
    for (const issue of strong.issues) {
      expect(issue.why.length).toBeGreaterThan(10);
    }
  });
});

describe("profile-aware scoring", () => {
  it("does not zero-out experience for a fresher with no roles", () => {
    const fresher = buildParsedFromText(
      "Amy Lee\namy@example.com\n\nEDUCATION\nB.Tech - XYZ Institute\n2021 - 2025",
    );
    expect(fresher.profile).toBe("fresher");
    const ev = evaluateExperience(fresher);
    expect(ev.normalized).toBeGreaterThan(0);
    expect(ev.issues[0].severity).not.toBe("critical");
  });

  it("marks missing experience as critical for an experienced profile", () => {
    // An experienced-looking resume (multi-year roles) but with the experience
    // section removed would be unusual; instead verify the critical path via a
    // non-fresher with no education and no roles → unknown, not fresher.
    const noExp = buildParsedFromText("Bob Fox\n\nSKILLS\nPython, SQL, AWS");
    const ev = evaluateExperience(noExp);
    expect(ev.normalized).toBe(0);
    expect(ev.issues[0].severity).toBe("critical");
  });
});

describe("contact scoring", () => {
  it("flags a missing email as critical", () => {
    const parsed = buildParsedFromText("Jane Roe\nSan Francisco, CA");
    const ev = evaluateContact(parsed);
    expect(ev.issues.some((i) => i.severity === "critical")).toBe(true);
  });
});

describe("fresher end-to-end", () => {
  it("scores the fresher fixture and prioritizes recommendations by weight", () => {
    const result = scoreResume(buildParsedFromText(FRESHER_RESUME_TEXT));
    expect(result.overall).toBeGreaterThan(0);
    // Recommendations sorted by category weight descending.
    const weights = result.recommendations.map(
      (r) => CATEGORY_WEIGHTS[r.category],
    );
    const sorted = [...weights].sort((a, b) => b - a);
    expect(weights).toEqual(sorted);
  });
});
