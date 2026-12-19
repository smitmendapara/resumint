import { describe, it, expect } from "vitest";
import { parseResume } from "./index";
import { ParseError } from "@/types/analysis";
import { makeTextPdf, makeEmptyTextPdf } from "./__fixtures__/make-pdf";
import { SAMPLE_RESUME_TEXT } from "./__fixtures__/sample-resume";

describe("parseResume (real PDF)", () => {
  it("parses a text-based resume PDF end to end", async () => {
    const bytes = await makeTextPdf(SAMPLE_RESUME_TEXT);
    const result = await parseResume(bytes);

    expect(result.meta.pageCount).toBe(1);
    expect(result.meta.charCount).toBeGreaterThan(100);
    expect(result.content.contact.email.value).toBe("john.carter@example.com");
    expect(result.sections.map((s) => s.canonical)).toEqual(
      expect.arrayContaining(["experience", "skills", "education"]),
    );
    expect(result.ats.textExtractable).toBe(true);
    expect(result.ats.likelyScanned).toBe(false);
    expect(result.profile).toBe("experienced");
  });

  it("rejects a non-PDF file as corrupted", async () => {
    const bytes = new TextEncoder().encode("this is not a pdf");
    await expect(parseResume(bytes)).rejects.toMatchObject({
      code: "CORRUPTED_PDF",
    } satisfies Partial<ParseError>);
  });

  it("rejects an image-only / empty-text PDF", async () => {
    const bytes = await makeEmptyTextPdf();
    await expect(parseResume(bytes)).rejects.toMatchObject({
      code: "IMAGE_ONLY",
    });
  });

  it("rejects empty input", async () => {
    await expect(parseResume(new Uint8Array(0))).rejects.toMatchObject({
      code: "EMPTY_PDF",
    });
  });
});
