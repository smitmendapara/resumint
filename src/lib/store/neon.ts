/**
 * Neon (serverless Postgres) implementation of AnalysisStore.
 *
 * Stores only the analysis JSON, keyed by content hash + engine version. Uses
 * the HTTP driver so it works in serverless/edge without a persistent
 * connection. Table is created lazily on first use.
 */

import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import type { AnalysisResult } from "@/types/analysis";
import type { AnalysisStore } from "@/lib/store/types";
import { CACHE_RETENTION_DAYS } from "@/lib/config/constants";

export class NeonAnalysisStore implements AnalysisStore {
  private readonly sql: NeonQueryFunction<false, false>;
  private ready: Promise<void> | null = null;

  constructor(connectionString: string) {
    this.sql = neon(connectionString);
  }

  private ensureSchema(): Promise<void> {
    if (!this.ready) {
      this.ready = (async () => {
        try {
          await this.sql`
            CREATE TABLE IF NOT EXISTS analyses (
              hash TEXT PRIMARY KEY,
              engine_version TEXT NOT NULL,
              result JSONB NOT NULL,
              created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
              last_access_at TIMESTAMPTZ NOT NULL DEFAULT now()
            )
          `;
        } catch (err) {
          const code = (err as { code?: string })?.code;
          const message = String((err as { message?: string })?.message ?? "");
          // 42501 = insufficient_privilege. When running as a least-privileged
          // app role, the table is created out-of-band (see db/schema.sql); we
          // proceed and let the actual queries use it.
          if (code === "42501" || /permission denied/i.test(message)) return;
          this.ready = null; // allow retry for transient errors
          throw err;
        }
      })();
    }
    return this.ready;
  }

  async get(hash: string, engineVersion: string): Promise<AnalysisResult | null> {
    await this.ensureSchema();
    const rows = (await this.sql`
      UPDATE analyses
      SET last_access_at = now()
      WHERE hash = ${hash} AND engine_version = ${engineVersion}
      RETURNING result
    `) as Array<{ result: AnalysisResult }>;

    if (rows.length === 0) return null;
    return rows[0].result;
  }

  async put(
    hash: string,
    engineVersion: string,
    result: AnalysisResult,
  ): Promise<void> {
    await this.ensureSchema();
    const { cached: _cached, ...clean } = result;
    void _cached;
    await this.sql`
      INSERT INTO analyses (hash, engine_version, result)
      VALUES (${hash}, ${engineVersion}, ${JSON.stringify(clean)}::jsonb)
      ON CONFLICT (hash) DO UPDATE
        SET engine_version = EXCLUDED.engine_version,
            result = EXCLUDED.result,
            last_access_at = now()
    `;
  }

  /** Delete analyses not accessed within the retention window. */
  async purgeExpired(): Promise<number> {
    await this.ensureSchema();
    const rows = (await this.sql`
      DELETE FROM analyses
      WHERE last_access_at < now() - make_interval(days => ${CACHE_RETENTION_DAYS})
      RETURNING hash
    `) as Array<{ hash: string }>;
    return rows.length;
  }
}
