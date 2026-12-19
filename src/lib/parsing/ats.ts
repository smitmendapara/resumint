/**
 * ATS compatibility heuristics (pure).
 *
 * These are HEURISTICS, not a simulation of any specific ATS. They flag layout
 * risks (multi-column, tables) from text-item positions, and summarize how
 * machine-readable the document is.
 */

import type { AtsSignals, DetectedSection } from "@/types/analysis";
import type { PageTextItem } from "@/lib/parsing/pdf";

const STANDARD_SECTIONS = new Set([
  "summary",
  "experience",
  "skills",
  "projects",
  "education",
  "certifications",
  "achievements",
]);

function analyzePageLayout(
  items: PageTextItem[],
  pageWidth: number,
): { multiColumn: boolean; table: boolean } {
  const wordy = items.filter((it) => it.str.trim().length > 8);

  // Multi-column: lots of wordy content starting past the page midpoint, across
  // many vertical positions (a sidebar), rather than the occasional right-aligned
  // date.
  const rightWordy = wordy.filter((it) => it.x > pageWidth * 0.5);
  const rightRows = new Set(rightWordy.map((it) => Math.round(it.y / 6)));
  const multiColumn = rightWordy.length >= 8 && rightRows.size >= 6;

  // Table: several rows that each split into 3+ horizontally separated clusters.
  const rows = new Map<number, number[]>();
  for (const it of items) {
    if (!it.str.trim()) continue;
    const key = Math.round(it.y / 4);
    const xs = rows.get(key) ?? [];
    xs.push(it.x);
    rows.set(key, xs);
  }
  let multiClusterRows = 0;
  for (const xs of rows.values()) {
    const sorted = [...xs].sort((a, b) => a - b);
    let clusters = sorted.length ? 1 : 0;
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] - sorted[i - 1] > 60) clusters++;
    }
    if (clusters >= 3) multiClusterRows++;
  }
  const table = multiClusterRows >= 4;

  return { multiColumn, table };
}

export function computeAtsSignals(params: {
  pages: string[];
  items: PageTextItem[][];
  pageWidths: number[];
  sections: DetectedSection[];
  charCount: number;
  pageCount: number;
}): AtsSignals {
  const { items, pageWidths, sections, charCount, pageCount } = params;

  let multiColumnRisk = false;
  let tableRisk = false;
  items.forEach((pageItems, i) => {
    const res = analyzePageLayout(pageItems, pageWidths[i] ?? 612);
    multiColumnRisk = multiColumnRisk || res.multiColumn;
    tableRisk = tableRisk || res.table;
  });

  const standardHeadingCount = new Set(
    sections.map((s) => s.canonical).filter((c) => STANDARD_SECTIONS.has(c)),
  ).size;

  return {
    textExtractable: charCount > 0,
    likelyScanned: charCount / Math.max(1, pageCount) < 25,
    multiColumnRisk,
    tableRisk,
    standardHeadingCount,
  };
}
