import { describe, it, expect } from "vitest";
import { normalizeText } from "./normalize";
import { detectSections, sectionBodyLines, preambleLines } from "./sections";
import { SAMPLE_RESUME_TEXT } from "./__fixtures__/sample-resume";

const { lines } = normalizeText(SAMPLE_RESUME_TEXT.split("\n"));
const sections = detectSections(lines);
const canon = sections.map((s) => s.canonical);

describe("detectSections", () => {
  it("detects all standard sections in the sample resume", () => {
    for (const key of [
      "summary",
      "experience",
      "skills",
      "projects",
      "education",
      "certifications",
    ]) {
      expect(canon).toContain(key);
    }
  });

  it("does not treat the name or contact line as a section", () => {
    expect(sections.find((s) => s.headingText === "John Carter")).toBeUndefined();
  });

  it("matches ALL-CAPS and multi-word headings via synonyms", () => {
    const { lines: l } = normalizeText(["PROFILE", "Some text", "Employment History", "Role"]);
    const s = detectSections(l).map((x) => x.canonical);
    expect(s).toContain("summary");
    expect(s).toContain("experience");
  });

  it("ignores sentence-like lines", () => {
    const { lines: l } = normalizeText(["I led a team of engineers."]);
    expect(detectSections(l)).toHaveLength(0);
  });
});

describe("sectionBodyLines / preambleLines", () => {
  it("returns summary body text", () => {
    const body = sectionBodyLines(lines, sections, "summary").join(" ");
    expect(body).toContain("Senior software engineer");
  });

  it("returns the header preamble before the first section", () => {
    const pre = preambleLines(lines, sections);
    expect(pre[0]).toBe("John Carter");
  });
});
