/**
 * In-memory AnalysisStore. Used for local dev and tests, and as a safe fallback
 * when no DATABASE_URL is configured (caching simply won't persist across
 * restarts / serverless instances). No external dependency.
 */

import type { AnalysisResult } from "@/types/analysis";
import type { AnalysisStore } from "@/lib/store/types";

interface Entry {
  engineVersion: string;
  result: AnalysisResult;
}

export class MemoryAnalysisStore implements AnalysisStore {
  private readonly map = new Map<string, Entry>();

  async get(hash: string, engineVersion: string): Promise<AnalysisResult | null> {
    const entry = this.map.get(hash);
    if (!entry || entry.engineVersion !== engineVersion) return null;
    return entry.result;
  }

  async put(
    hash: string,
    engineVersion: string,
    result: AnalysisResult,
  ): Promise<void> {
    // Don't persist the transient `cached` flag.
    const { cached: _cached, ...clean } = result;
    void _cached;
    this.map.set(hash, { engineVersion, result: clean });
  }
}
