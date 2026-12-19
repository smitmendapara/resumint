import { describe, it, expect } from "vitest";
import { MemoryAnalysisStore } from "./memory";
import type { AnalysisResult } from "@/types/analysis";

function sampleResult(): AnalysisResult {
  return {
    score: {
      overall: 80,
      bandLabel: "Good",
      assessment: "ok",
      categories: [],
      strengths: [],
      issues: [],
      recommendations: [],
    },
    content: {
      contact: {
        name: { value: null, confidence: "missing" },
        email: { value: null, confidence: "missing" },
        phone: { value: null, confidence: "missing" },
        location: { value: null, confidence: "missing" },
        linkedin: { value: null, confidence: "missing" },
        website: { value: null, confidence: "missing" },
        github: { value: null, confidence: "missing" },
      },
      summary: { value: null, confidence: "missing" },
      experience: [],
      skills: [],
      projects: [],
      education: [],
      certifications: [],
    },
    ats: {
      textExtractable: true,
      likelyScanned: false,
      multiColumnRisk: false,
      tableRisk: false,
      standardHeadingCount: 3,
    },
    meta: { pageCount: 1, wordCount: 100, charCount: 500 },
    profile: "experienced",
    analyzedAt: "2026-01-01T00:00:00.000Z",
  };
}

describe("MemoryAnalysisStore", () => {
  it("stores and retrieves by hash + engine version", async () => {
    const store = new MemoryAnalysisStore();
    await store.put("abc", "1", sampleResult());
    const got = await store.get("abc", "1");
    expect(got?.score.overall).toBe(80);
  });

  it("misses on engine version mismatch", async () => {
    const store = new MemoryAnalysisStore();
    await store.put("abc", "1", sampleResult());
    expect(await store.get("abc", "2")).toBeNull();
  });

  it("misses on unknown hash", async () => {
    const store = new MemoryAnalysisStore();
    expect(await store.get("nope", "1")).toBeNull();
  });

  it("does not persist the transient cached flag", async () => {
    const store = new MemoryAnalysisStore();
    await store.put("abc", "1", { ...sampleResult(), cached: true });
    const got = await store.get("abc", "1");
    expect(got?.cached).toBeUndefined();
  });
});
