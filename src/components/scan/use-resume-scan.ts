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
  /** Number of stages completed so far. */
  completedStages: number;
  totalStages: number;
  /** 0–100, derived from real stage completion. */
  percent: number;
  result: AnalysisResult | null;
  error: ScanError | null;
  scan: (file: File) => Promise<void>;
  retry: () => void;
  reset: () => void;
}

const TOTAL = SCAN_STAGES.length;

export function useResumeScan(): UseResumeScan {
  const [status, setStatus] = React.useState<ScanStatus>("idle");
  const [completedStages, setCompletedStages] = React.useState(0);
  const [result, setResult] = React.useState<AnalysisResult | null>(null);
  const [error, setError] = React.useState<ScanError | null>(null);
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
        setError(
          data ?? {
            code: "UNEXPECTED",
            message: "The scan could not be started. Please try again.",
          },
        );
        setStatus("error");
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
          const dataLine = chunk
            .split("\n")
            .find((l) => l.startsWith("data:"));
          if (!dataLine) continue;
          let event: ScanEvent;
          try {
            event = JSON.parse(dataLine.slice(5).trim()) as ScanEvent;
          } catch {
            continue;
          }
          if (event.type === "stage") {
            setCompletedStages(event.index + 1);
          } else if (event.type === "done") {
            setResult(event.result);
            setCompletedStages(TOTAL);
            setStatus("done");
          } else if (event.type === "error") {
            setError({ code: event.code, message: event.message });
            setStatus("error");
          }
        }
      }
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setError({
        code: "NETWORK",
        message:
          "We lost connection during the scan. Check your network and try again.",
      });
      setStatus("error");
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
    scan,
    retry,
    reset,
  };
}
