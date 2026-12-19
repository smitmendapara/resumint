"use client";

import * as React from "react";
import type { AnalysisResult } from "@/types/analysis";
import type { ScanEvent } from "@/types/scan";
import { SCAN_STAGES } from "@/lib/config/constants";

export type ScanStatus = "idle" | "scanning" | "done" | "error";

export interface ScanError {
  code: string;
  message: string;
}

export interface UseResumeScan {
  status: ScanStatus;
  completedStages: number;
  totalStages: number;
  percent: number;
  result: AnalysisResult | null;
  error: ScanError | null;
  /** Optional job description captured at upload time (for the Job match tab). */
  jobDescription: string;
  setJobDescription: (value: string) => void;
  scan: (file: File) => Promise<void>;
  retry: () => void;
  reset: () => void;
}

const TOTAL = SCAN_STAGES.length;
/**
 * Minimum time each real stage is shown. The stages are genuine (emitted as the
 * backend finishes each step); parsing+scoring is just so fast that, without
 * pacing, they'd flash by. We pace the DISPLAY so the real progress is visible —
 * if the backend is slower than this, actual timing takes over.
 */
const STAGE_PACE_MS = 260;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useResumeScan(): UseResumeScan {
  const [status, setStatus] = React.useState<ScanStatus>("idle");
  const [completedStages, setCompletedStages] = React.useState(0);
  const [result, setResult] = React.useState<AnalysisResult | null>(null);
  const [error, setError] = React.useState<ScanError | null>(null);
  const [jobDescription, setJobDescription] = React.useState("");
  const lastFile = React.useRef<File | null>(null);
  const abortRef = React.useRef<AbortController | null>(null);

  const reset = React.useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus("idle");
    setCompletedStages(0);
    setResult(null);
    setError(null);
  }, []);

  const scan = React.useCallback(async (file: File) => {
    lastFile.current = file;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus("scanning");
    setCompletedStages(0);
    setResult(null);
    setError(null);

    // Shared between the network reader and the display pacer.
    let target = 0;
    let pendingResult: AnalysisResult | null = null;
    let streamError: ScanError | null = null;
    let streamEnded = false;

    const readStream = async () => {
      try {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch("/api/scan", {
          method: "POST",
          body: form,
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const data = (await res.json().catch(() => null)) as ScanError | null;
          streamError = data ?? {
            code: "UNEXPECTED",
            message: "The scan could not be started. Please try again.",
          };
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const chunks = buffer.split("\n\n");
          buffer = chunks.pop() ?? "";
          for (const chunk of chunks) {
            const dataLine = chunk.split("\n").find((l) => l.startsWith("data:"));
            if (!dataLine) continue;
            let event: ScanEvent;
            try {
              event = JSON.parse(dataLine.slice(5).trim()) as ScanEvent;
            } catch {
              continue;
            }
            if (event.type === "stage") {
              target = Math.max(target, event.index + 1);
            } else if (event.type === "done") {
              pendingResult = event.result;
              target = TOTAL;
            } else if (event.type === "error") {
              streamError = { code: event.code, message: event.message };
            }
          }
        }
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          streamError = {
            code: "NETWORK",
            message:
              "We lost connection during the scan. Check your network and try again.",
          };
        }
      } finally {
        streamEnded = true;
      }
    };

    const streamTask = readStream();

    // Display pacer — advances one real, completed stage at a time.
    let displayed = 0;
    try {
      for (;;) {
        if (controller.signal.aborted) return;
        if (streamError) {
          setError(streamError);
          setStatus("error");
          return;
        }
        // Cached hits are instant — no pacing needed.
        if (pendingResult && (pendingResult as AnalysisResult).cached) {
          setCompletedStages(TOTAL);
          setResult(pendingResult);
          setStatus("done");
          return;
        }
        if (displayed < target) {
          displayed += 1;
          setCompletedStages(displayed);
          await sleep(STAGE_PACE_MS);
          continue;
        }
        if (pendingResult && displayed >= TOTAL) {
          setResult(pendingResult);
          setStatus("done");
          return;
        }
        if (streamEnded && !pendingResult && !streamError) {
          setError({
            code: "UNEXPECTED",
            message: "The scan ended unexpectedly. Please try again.",
          });
          setStatus("error");
          return;
        }
        await sleep(60);
      }
    } finally {
      await streamTask.catch(() => {});
    }
  }, []);

  const retry = React.useCallback(() => {
    if (lastFile.current) void scan(lastFile.current);
  }, [scan]);

  const percent =
    status === "done"
      ? 100
      : Math.min(100, Math.round((completedStages / TOTAL) * 100));

  return {
    status,
    completedStages,
    totalStages: TOTAL,
    percent,
    result,
    error,
    jobDescription,
    setJobDescription,
    scan,
    retry,
    reset,
  };
}
