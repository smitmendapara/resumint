import { describe, it, expect } from "vitest";
import { validateFile, formatFileSize } from "./file";
import { MAX_FILE_SIZE_BYTES } from "@/lib/config/constants";

const ok = { name: "resume.pdf", size: 1024, type: "application/pdf" };

describe("validateFile", () => {
  it("accepts a valid PDF", () => {
    expect(validateFile(ok)).toBeNull();
  });

  it("accepts an uppercase extension", () => {
    expect(validateFile({ ...ok, name: "Resume.PDF" })).toBeNull();
  });

  it("accepts an empty MIME type when extension is valid (drag-drop case)", () => {
    expect(validateFile({ ...ok, type: "" })).toBeNull();
  });

  it("rejects a non-PDF extension", () => {
    expect(validateFile({ ...ok, name: "resume.docx" })?.code).toBe(
      "INVALID_EXTENSION",
    );
  });

  it("rejects a wrong MIME type", () => {
    expect(
      validateFile({ ...ok, type: "application/msword" })?.code,
    ).toBe("INVALID_MIME");
  });

  it("rejects an empty file", () => {
    expect(validateFile({ ...ok, size: 0 })?.code).toBe("EMPTY_FILE");
  });

  it("rejects a file over the size limit", () => {
    expect(
      validateFile({ ...ok, size: MAX_FILE_SIZE_BYTES + 1 })?.code,
    ).toBe("TOO_LARGE");
  });

  it("accepts a file exactly at the size limit", () => {
    expect(validateFile({ ...ok, size: MAX_FILE_SIZE_BYTES })).toBeNull();
  });
});

describe("formatFileSize", () => {
  it("formats bytes, KB, and MB", () => {
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(1536)).toBe("1.5 KB");
    expect(formatFileSize(5 * 1024 * 1024)).toBe("5.0 MB");
  });
});
