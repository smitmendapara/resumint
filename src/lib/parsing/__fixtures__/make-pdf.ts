/**
 * Test-only helpers to generate real PDFs with pdf-lib so we can exercise the
 * actual PDF text-extraction path. NOT used in production.
 */

import { PDFDocument, StandardFonts } from "pdf-lib";

/** Render multi-line text into a single-page, text-based PDF. */
export async function makeTextPdf(text: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([612, 792]);
  const size = 10;
  const margin = 50;
  let y = 792 - margin;

  for (const line of text.split("\n")) {
    if (y < margin) {
      y = 792 - margin;
      doc.addPage([612, 792]);
    }
    // Sanitize characters StandardFonts can't encode (e.g. bullets).
    const safe = line.replace(/[•]/g, "-").replace(/[^\x20-\x7E]/g, "");
    page.drawText(safe, { x: margin, y, size, font });
    y -= size * 1.6;
  }

  return doc.save();
}

/** A PDF with (almost) no extractable text, to simulate a scanned/image PDF. */
export async function makeEmptyTextPdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.addPage([612, 792]);
  return doc.save();
}
