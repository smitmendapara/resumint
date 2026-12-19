import { describe, it, expect } from "vitest";
import { normalizeText } from "./normalize";
import { detectSections } from "./sections";
import {
  extractContent,
  findPhone,
  EMAIL_RE,
  DATE_RANGE_RE,
} from "./extract";
import { SAMPLE_RESUME_TEXT } from "./__fixtures__/sample-resume";

const { lines } = normalizeText(SAMPLE_RESUME_TEXT.split("\n"));
const sections = detectSections(lines);
const content = extractContent(lines, sections);

describe("contact extraction", () => {
  it("extracts name with high confidence from the first line", () => {
    expect(content.contact.name.value).toBe("John Carter");
    expect(content.contact.name.confidence).toBe("high");
  });

  it("extracts email, phone, location, linkedin, github", () => {
    expect(content.contact.email.value).toBe("john.carter@example.com");
    expect(content.contact.phone.value).toContain("555-0132");
    expect(content.contact.location.value).toBe("San Francisco, CA");
    expect(content.contact.linkedin.value).toMatch(/linkedin\.com\/in\/johncarter/);
    expect(content.contact.github.value).toMatch(/github\.com\/johncarter/);
  });

  it("marks truly-missing fields as missing, never invented", () => {
    const { lines: l } = normalizeText(["Jane Roe", "no contacts here"]);
    const c = extractContent(l, detectSections(l)).contact;
    expect(c.email.value).toBeNull();
    expect(c.email.confidence).toBe("missing");
  });
});

describe("summary extraction", () => {
  it("captures the professional summary", () => {
    expect(content.summary.value).toContain("Senior software engineer");
  });
});

describe("experience extraction", () => {
  it("splits into two roles with bullets, titles and dates", () => {
    expect(content.experience).toHaveLength(2);
    const [first, second] = content.experience;
    expect(first.title).toBe("Senior Software Engineer");
    expect(first.company).toBe("Acme Corp");
    expect(first.startDate).toMatch(/2021/);
    expect(first.endDate).toMatch(/present/i);
    expect(first.bullets.length).toBe(2);
    expect(second.title).toBe("Software Engineer");
    expect(second.company).toBe("Globex");
  });
});

describe("skills extraction", () => {
  it("flattens categorized, comma-separated skills", () => {
    expect(content.skills).toEqual(
      expect.arrayContaining([
        "JavaScript",
        "TypeScript",
        "Python",
        "React",
        "Node.js",
        "Next.js",
      ]),
    );
  });
});

describe("projects / education / certifications", () => {
  it("extracts a project with bullets", () => {
    expect(content.projects[0].name).toBe("Resume Scanner");
    expect(content.projects[0].bullets[0]).toContain("serverless PDF parser");
  });

  it("extracts an education entry with degree and institution", () => {
    expect(content.education).toHaveLength(1);
    expect(content.education[0].degree).toMatch(/B\.S/i);
    expect(content.education[0].institution).toContain("Stanford University");
  });

  it("extracts certifications", () => {
    expect(content.certifications).toContain("AWS Certified Solutions Architect");
  });
});

describe("pattern helpers", () => {
  it("findPhone requires 10–15 digits (ignores year ranges)", () => {
    expect(findPhone("worked 2019 - 2021")).toBeNull();
    expect(findPhone("call +1 (415) 555-0132")).toContain("555-0132");
  });

  it("EMAIL_RE and DATE_RANGE_RE behave", () => {
    expect("a.b@c.io".match(EMAIL_RE)?.[0]).toBe("a.b@c.io");
    expect(DATE_RANGE_RE.test("Jan 2020 - Present")).toBe(true);
    expect(DATE_RANGE_RE.test("just words")).toBe(false);
  });
});
