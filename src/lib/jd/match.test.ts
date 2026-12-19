import { describe, it, expect } from "vitest";
import { matchJobDescription } from "./match";
import { normalizeText } from "@/lib/parsing/normalize";
import { detectSections } from "@/lib/parsing/sections";
import { extractContent } from "@/lib/parsing/extract";
import { SAMPLE_RESUME_TEXT } from "@/lib/parsing/__fixtures__/sample-resume";

function contentFrom(text: string) {
  const { lines } = normalizeText(text.split("\n"));
  return extractContent(lines, detectSections(lines));
}

const content = contentFrom(SAMPLE_RESUME_TEXT);
// Sample resume skills: JavaScript, TypeScript, Python, React, Node.js, Next.js

describe("matchJobDescription", () => {
  it("classifies matched / partial / missing skills", () => {
    const jd = `We need a frontend engineer skilled in React, TypeScript and
      JavaScript. Experience with Kubernetes and AWS is required. 5+ years.`;
    const r = matchJobDescription(jd, content);

    expect(r.matched).toEqual(
      expect.arrayContaining(["React", "TypeScript", "JavaScript"]),
    );
    expect(r.missing).toContain("Kubernetes");
    // AWS appears in the resume's certifications (not the skills list) → partial.
    expect(r.partial).toContain("AWS");
    expect(r.totalKeywords).toBeGreaterThan(0);
    expect(r.score).toBeGreaterThan(0);
    expect(r.score).toBeLessThanOrEqual(100);
  });

  it("scores 100 when all JD skills are in the resume skills list", () => {
    const jd = "Looking for React, TypeScript, Python.";
    const r = matchJobDescription(jd, content);
    expect(r.missing).toHaveLength(0);
    expect(r.partial).toHaveLength(0);
    expect(r.score).toBe(100);
  });

  it("does not confuse C with C++ (token boundaries)", () => {
    const jd = "Strong C++ skills required.";
    const r = matchJobDescription(jd, content);
    const all = [...r.matched, ...r.partial, ...r.missing];
    expect(all).toContain("C++");
    expect(all).not.toContain("C");
  });

  it("detects a years-of-experience requirement", () => {
    const r = matchJobDescription("Senior role, 8+ years required.", content);
    expect(r.experienceNote).toMatch(/8\+ years/);
  });

  it("handles a JD with no recognizable skills", () => {
    const r = matchJobDescription("We value hard work and good vibes.", content);
    expect(r.totalKeywords).toBe(0);
    expect(r.score).toBe(0);
    expect(r.recommendations[0]).toMatch(/couldn't detect/i);
  });

  it("marks a skill shown only in experience as partial", () => {
    // "Go" is a lexicon skill; add it to a bullet but not the skills list.
    const c = contentFrom(
      `Jane Dev\njane@example.com\n\nWORK EXPERIENCE\nEngineer - Acme\n2019 - 2022\n- Built services in Go and gRPC.\n\nSKILLS\nPython, SQL`,
    );
    const r = matchJobDescription("We use Go heavily.", c);
    expect(r.partial).toContain("Go");
    expect(r.matched).not.toContain("Go");
  });
});
