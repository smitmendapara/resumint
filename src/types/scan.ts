/**
 * Event protocol streamed from the scan API (SSE) to the client.
 * Shared by server (emit) and client (consume) so they can't drift.
 */

import type { ScanStageId } from "@/lib/config/constants";
import type { AnalysisResult } from "@/types/analysis";

/** Emitted when a real processing stage completes. `index` is 0-based. */
export interface ScanStageEvent {
  type: "stage";
  stageId: ScanStageId;
  index: number;
  total: number;
}

export interface ScanDoneEvent {
  type: "done";
  result: AnalysisResult;
}

export interface ScanErrorEvent {
  type: "error";
  /** Machine-readable code (ParseErrorCode | validation/rate-limit codes). */
  code: string;
  message: string;
}

export type ScanEvent = ScanStageEvent | ScanDoneEvent | ScanErrorEvent;
