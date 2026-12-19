/**
 * Low-level PDF loading and text extraction.
 *
 * Uses `unpdf` (a serverless-friendly build of pdf.js) so it runs on Vercel and
 * Cloudflare without native dependencies. This module only deals with bytes →
 * text/positions and error classification; all resume-specific interpretation
 * happens in the pure modules (normalize/sections/extract/ats/profile).
 */

import { getDocumentProxy, extractText, extractTextItems } from "unpdf";
import { ParseError } from "@/types/analysis";
import { MAX_PDF_PAGES } from "@/lib/config/constants";

/** A positioned text fragment on a page (origin bottom-left, PDF units). */
export interface PageTextItem {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
}

export interface LoadedPdf {
  pageCount: number;
  /** Extracted text, one string per page. */
  pages: string[];
  /** Positioned text items, one array per page (for layout heuristics). */
  items: PageTextItem[][];
  /** Estimated width of each page in PDF units (for column detection). */
  pageWidths: number[];
}

/** PDFs begin with "%PDF-" within the first bytes. */
function hasPdfMagic(bytes: Uint8Array): boolean {
  const header = new TextDecoder("latin1").decode(bytes.subarray(0, 1024));
  return header.includes("%PDF-");
}

/** Map a pdf.js / unpdf load error to a typed ParseError. */
function mapLoadError(err: unknown): ParseError {
  const name =
    (err as { name?: string })?.name ??
    (err as { constructor?: { name?: string } })?.constructor?.name ??
    "";
  const message = (err as { message?: string })?.message ?? "";
  const haystack = `${name} ${message}`.toLowerCase();

  if (haystack.includes("password")) {
    return new ParseError(
      "PASSWORD_PROTECTED",
      "This PDF is password-protected. Please remove the password and try again.",
    );
  }
  if (haystack.includes("empty") || haystack.includes("no data")) {
    return new ParseError("EMPTY_PDF", "This PDF appears to be empty.");
  }
  return new ParseError(
    "CORRUPTED_PDF",
    "We couldn't read this PDF. It may be corrupted or not a valid PDF file.",
  );
}

export async function loadPdf(bytes: Uint8Array): Promise<LoadedPdf> {
  if (bytes.byteLength === 0) {
    throw new ParseError("EMPTY_PDF", "This file is empty.");
  }
  if (!hasPdfMagic(bytes)) {
    throw new ParseError(
      "CORRUPTED_PDF",
      "This file is not a valid PDF (missing PDF signature).",
    );
  }

  let pdf: Awaited<ReturnType<typeof getDocumentProxy>>;
  try {
    pdf = await getDocumentProxy(bytes);
  } catch (err) {
    throw mapLoadError(err);
  }

  const pageCount: number = pdf.numPages;
  if (!pageCount || pageCount < 1) {
    throw new ParseError("EMPTY_PDF", "This PDF has no pages.");
  }
  if (pageCount > MAX_PDF_PAGES) {
    throw new ParseError(
      "TOO_MANY_PAGES",
      `This PDF has ${pageCount} pages. Please upload a resume of ${MAX_PDF_PAGES} pages or fewer.`,
    );
  }

  let pages: string[];
  let itemsByPage: PageTextItem[][];
  try {
    const textResult = await extractText(pdf, { mergePages: false });
    pages = Array.isArray(textResult.text)
      ? textResult.text
      : [textResult.text];

    const itemsResult = await extractTextItems(pdf);
    itemsByPage = (itemsResult.items ?? []).map((pageItems) =>
      (pageItems ?? [])
        .filter((it) => typeof it?.str === "string")
        .map((it) => ({
          str: it.str,
          x: it.x ?? 0,
          y: it.y ?? 0,
          width: it.width ?? 0,
          height: it.height ?? 0,
          fontSize: it.fontSize ?? it.height ?? 0,
        })),
    );
  } catch {
    throw new ParseError(
      "EXTRACTION_FAILED",
      "We couldn't extract text from this PDF. Please try a different file.",
    );
  }

  const pageWidths = itemsByPage.map((items) => {
    let maxRight = 0;
    for (const it of items) maxRight = Math.max(maxRight, it.x + it.width);
    // Fall back to US Letter width if a page had no positioned items.
    return maxRight > 0 ? maxRight : 612;
  });

  return { pageCount, pages, items: itemsByPage, pageWidths };
}
