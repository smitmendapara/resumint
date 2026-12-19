import { describe, it, expect } from "vitest";
import { runAnalysis } from "./analyze";
import type { ScanEvent } from "@/types/scan";
import { SCAN_STAGES } from "@/lib/config/constants";
import { makeTextPdf } from "@/lib/parsing/__fixtures__/make-pdf";
import { SAMPLE_RESUME_TEXT } from "@/lib/parsing/__fixtures__/sample-resume";

async function collect(bytes: Uint8Array): Promise<ScanEvent[]> {
  const events: ScanEvent[] = [];
  for await (const e of runAnalysis(bytes)) events.push(e);
  return events;
}

describe("runAnalysis", () => {
  it("emits all stages in order, then a done event with a result", async () => {
    const bytes = await makeTextPdf(SAMPLE_RESUME_TEXT);
    const events = await collect(bytes);

    const stageIds = events
      .filter((e) => e.type === "stage")
      .map((e) => (e.type === "stage" ? e.stageId : ""));
    expect(stageIds).toEqual(SCAN_STAGES.map((s) => s.id));

    // Stage indices are strictly increasing.
    const indices = events
      .filter((e) => e.type === "stage")
      .map((e) => (e.type === "stage" ? e.index : -1));
    expect(indices).toEqual([...indices].sort((a, b) => a - b));

    const last = events.at(-1);
    expect(last?.type).toBe("done");
    if (last?.type === "done") {
      expect(last.result.score.overall).toBeGreaterThan(0);
      expect(last.result.analyzedAt).toBeTruthy();
    }
  });

  it("emits an error event (not throw) for a non-PDF file", async () => {
    const bytes = new TextEncoder().encode("not a pdf");
    const events = await collect(bytes);
    const last = events.at(-1);
    expect(last?.type).toBe("error");
    if (last?.type === "error") expect(last.code).toBe("CORRUPTED_PDF");
  });

  it("emits an IMAGE_ONLY error for a text-less PDF", async () => {
    const { makeEmptyTextPdf } = await import(
      "@/lib/parsing/__fixtures__/make-pdf"
    );
    const bytes = await makeEmptyTextPdf();
    const events = await collect(bytes);
    const last = events.at(-1);
    expect(last?.type).toBe("error");
    if (last?.type === "error") expect(last.code).toBe("IMAGE_ONLY");
  });
});
