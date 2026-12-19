import { describe, it, expect } from "vitest";
import { runAnalysisWithCache } from "./analyze";
import type { ScanEvent } from "@/types/scan";
import { MemoryAnalysisStore } from "@/lib/store/memory";
import { makeTextPdf } from "@/lib/parsing/__fixtures__/make-pdf";
import { SAMPLE_RESUME_TEXT } from "@/lib/parsing/__fixtures__/sample-resume";

async function collect(gen: AsyncGenerator<ScanEvent>): Promise<ScanEvent[]> {
  const out: ScanEvent[] = [];
  for await (const e of gen) out.push(e);
  return out;
}

describe("runAnalysisWithCache", () => {
  it("runs a full analysis on a miss, then serves a cached result on a hit", async () => {
    const store = new MemoryAnalysisStore();
    const bytes = await makeTextPdf(SAMPLE_RESUME_TEXT);
    // Each request gets its own buffer in production; pdf.js mutates the input,
    // so pass independent copies here to simulate two separate uploads.

    // First run: full pipeline, result stored, not marked cached.
    const first = await collect(
      runAnalysisWithCache(new Uint8Array(bytes), store),
    );
    const firstStages = first.filter((e) => e.type === "stage");
    const firstDone = first.at(-1);
    expect(firstStages.length).toBeGreaterThan(0);
    expect(firstDone?.type).toBe("done");
    if (firstDone?.type === "done") expect(firstDone.result.cached).toBeFalsy();

    // Second run with identical bytes: instant cache hit, no stage events.
    const second = await collect(
      runAnalysisWithCache(new Uint8Array(bytes), store),
    );
    expect(second.filter((e) => e.type === "stage")).toHaveLength(0);
    expect(second).toHaveLength(1);
    const secondDone = second[0];
    expect(secondDone.type).toBe("done");
    if (secondDone.type === "done") {
      expect(secondDone.result.cached).toBe(true);
      expect(secondDone.result.score.overall).toBeGreaterThan(0);
    }
  });

  it("still returns a result if the cache read throws", async () => {
    const bytes = await makeTextPdf(SAMPLE_RESUME_TEXT);
    const brokenStore = {
      get: async () => {
        throw new Error("db down");
      },
      put: async () => {},
    };
    const events = await collect(runAnalysisWithCache(bytes, brokenStore));
    expect(events.at(-1)?.type).toBe("done");
  });
});
