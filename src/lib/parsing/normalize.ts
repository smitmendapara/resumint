/**
 * Text normalization (pure).
 *
 * Turns raw per-page PDF text into a clean list of lines that the section and
 * content extractors can reason about. No PDF or React dependencies.
 */

const BULLET_GLYPHS = /[•●○◦‣▪·∙*]/g;
// Control chars except newline/tab; also zero-width and BOM.
const CONTROL_CHARS = /[\u0000-\u0008\u000B-\u001F\u007F​-‍﻿]/g;

export interface NormalizedText {
  /** Cleaned lines. Blank lines are preserved (as "") but never doubled. */
  lines: string[];
  /** All lines joined by "\n". */
  text: string;
}

function cleanLine(line: string): string {
  return line
    .replace(CONTROL_CHARS, "")
    .replace(BULLET_GLYPHS, "•")
    // Normalize en/em dashes and non-breaking hyphens to a plain hyphen so date
    // ranges like "2019 – 2021" parse consistently.
    .replace(/[‒-―−]/g, "-")
    // Normalize smart quotes.
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    // Collapse runs of whitespace within the line.
    .replace(/[ \t ]+/g, " ")
    .trim();
}

export function normalizeText(pages: string[]): NormalizedText {
  const rawLines = pages.join("\n").split(/\r\n|\r|\n/);

  const lines: string[] = [];
  for (const raw of rawLines) {
    const cleaned = cleanLine(raw);
    if (cleaned === "") {
      // Collapse consecutive blank lines into a single separator.
      if (lines.length > 0 && lines[lines.length - 1] !== "") lines.push("");
      continue;
    }
    lines.push(cleaned);
  }

  // Trim leading/trailing blank separators.
  while (lines.length && lines[0] === "") lines.shift();
  while (lines.length && lines[lines.length - 1] === "") lines.pop();

  return { lines, text: lines.join("\n") };
}

/** Count non-whitespace characters across pages (for image-only detection). */
export function meaningfulCharCount(pages: string[]): number {
  return pages.join("").replace(/\s/g, "").length;
}
