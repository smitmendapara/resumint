/**
 * Persistence interface for analysis caching / dedup (Phase 9).
 *
 * We store ONLY the analysis JSON (never the raw PDF), keyed by the SHA-256 of
 * the file bytes plus the engine version. Call sites depend on this interface
 * only, so the backend (Neon, in-memory, or future R2) is swappable.
 */

import type { AnalysisResult } from "@/types/analysis";

export interface AnalysisStore {
  /**
   * Return a cached analysis for this content hash produced by the given engine
   * version, or null on miss. Implementations should refresh "last accessed".
   */
  get(hash: string, engineVersion: string): Promise<AnalysisResult | null>;

  /** Store (upsert) an analysis for this content hash + engine version. */
  put(
    hash: string,
    engineVersion: string,
    result: AnalysisResult,
  ): Promise<void>;
}
