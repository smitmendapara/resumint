import { describe, it, expect } from "vitest";
import { normalizeText } from "./normalize";
import { detectSections } from "./sections";
import { extractContent } from "./extract";
import { inferProfile } from "./profile";
import {
  SAMPLE_RESUME_TEXT,
  FRESHER_RESUME_TEXT,
} from "./__fixtures__/sample-resume";

function profileOf(text: string) {
  const { lines } = normalizeText(text.split("\n"));
  const sections = detectSections(lines);
  return inferProfile(extractContent(lines, sections));
}

describe("inferProfile", () => {
  it("classifies a multi-role candidate as experienced", () => {
    expect(profileOf(SAMPLE_RESUME_TEXT)).toBe("experienced");
  });

  it("classifies an intern-only graduate as fresher", () => {
    expect(profileOf(FRESHER_RESUME_TEXT)).toBe("fresher");
  });

  it("returns unknown with no experience and no education", () => {
    expect(profileOf("Jane Roe\njane@example.com")).toBe("unknown");
  });
});
