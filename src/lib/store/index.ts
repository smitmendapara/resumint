/**
 * Resolves the active AnalysisStore.
 *
 * - If DATABASE_URL is set → Neon (persistent dedup/caching across requests).
 * - Otherwise → in-memory (dev / no-DB; the app still works, caching just
 *   doesn't persist).
 *
 * A module-level singleton avoids re-creating the client per request.
 */

import type { AnalysisStore } from "@/lib/store/types";
import { MemoryAnalysisStore } from "@/lib/store/memory";
import { NeonAnalysisStore } from "@/lib/store/neon";

let store: AnalysisStore | null = null;

export function getAnalysisStore(): AnalysisStore {
  if (store) return store;
  const url = process.env.DATABASE_URL;
  store = url ? new NeonAnalysisStore(url) : new MemoryAnalysisStore();
  return store;
}

/** Whether persistent caching is configured (for diagnostics/UX copy). */
export function isPersistentCacheEnabled(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export type { AnalysisStore } from "@/lib/store/types";
