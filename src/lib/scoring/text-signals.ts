/**
 * Reusable text signals for scoring (pure).
 *
 * Keeping these here avoids duplicating the same heuristics across category
 * analyzers and keeps the double-counting rules explicit.
 */

/** Strong resume action verbs (lower-cased). */
export const ACTION_VERBS = new Set([
  "achieved", "architected", "automated", "built", "created", "delivered",
  "designed", "developed", "directed", "drove", "engineered", "established",
  "expanded", "generated", "implemented", "improved", "increased", "initiated",
  "launched", "led", "managed", "mentored", "migrated", "optimized",
  "orchestrated", "overhauled", "pioneered", "reduced", "refactored",
  "resolved", "scaled", "shipped", "spearheaded", "streamlined", "transformed",
]);

/** Weak phrasing that signals duties rather than accomplishments. */
export const WEAK_PHRASES = [
  "responsible for",
  "duties included",
  "worked on",
  "helped with",
  "assisted with",
  "tasked with",
  "in charge of",
];

const FIRST_WORD_RE = /^([a-zA-Z]+)/;

/** Does a bullet start with a recognized action verb? */
export function startsWithActionVerb(bullet: string): boolean {
  const word = bullet.match(FIRST_WORD_RE)?.[1]?.toLowerCase();
  return word ? ACTION_VERBS.has(word) : false;
}

/** Does text contain a quantified result (%, money, or a meaningful number)? */
export function hasQuantification(text: string): boolean {
  if (/\d+\s?%/.test(text)) return true;
  if (/[$£€]\s?\d/.test(text)) return true;
  // A number of 2+ digits, or a number followed by a scale word.
  if (/\b\d{2,}\b/.test(text)) return true;
  if (/\b\d+\s?(k|m|bn|billion|million|thousand|x)\b/i.test(text)) return true;
  return false;
}

export function containsWeakPhrase(text: string): boolean {
  const lower = text.toLowerCase();
  return WEAK_PHRASES.some((p) => lower.includes(p));
}

export function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

/**
 * Detect inconsistent date formatting across entries (e.g. mixing "Jan 2020"
 * with "01/2020" with "2020"). Returns true when 2+ distinct styles appear.
 */
export function hasInconsistentDates(dates: Array<string | null>): boolean {
  const styles = new Set<string>();
  for (const d of dates) {
    if (!d) continue;
    if (/^[a-z]{3,}\.?\s*\d{4}$/i.test(d)) styles.add("monthYear");
    else if (/^\d{1,2}\/\d{4}$/.test(d)) styles.add("numeric");
    else if (/^\d{4}$/.test(d)) styles.add("yearOnly");
    else styles.add("other");
  }
  return styles.size >= 2;
}
