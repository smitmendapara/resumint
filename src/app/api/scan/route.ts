/**
 * POST /api/scan
 *
 * Accepts a single PDF (multipart form field `file`), validates it server-side,
 * then streams real stage-based progress and the final analysis as Server-Sent
 * Events. Pre-stream failures (rate limit, validation) return a normal JSON
 * error with the appropriate HTTP status.
 *
 * Privacy: the file is processed in memory and never persisted or logged.
 */

import { NextResponse } from "next/server";
import { validateFile } from "@/lib/validation/file";
import { MAX_FILE_SIZE_BYTES } from "@/lib/config/constants";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { runAnalysisWithCache } from "@/lib/scan/analyze";
import { getAnalysisStore } from "@/lib/store";

// Route handlers run on the Node.js runtime by default (required by unpdf/pdf.js)
// and are dynamic because this one reads the request body. With Next's Cache
// Components enabled, the `runtime`/`dynamic` segment exports are disallowed.

function jsonError(code: string, message: string, status: number, extra?: Record<string, string>) {
  return NextResponse.json({ code, message }, { status, headers: extra });
}

export async function POST(request: Request) {
  // --- rate limit -----------------------------------------------------------
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`scan:${ip}`);
  if (!rl.ok) {
    return jsonError(
      "RATE_LIMITED",
      `You've reached the limit of ${rl.limit} scans. Please try again in ${rl.retryAfter}s.`,
      429,
      { "Retry-After": String(rl.retryAfter) },
    );
  }

  // --- read + validate upload ----------------------------------------------
  let file: File | null = null;
  try {
    const form = await request.formData();
    const entry = form.get("file");
    if (entry instanceof File) file = entry;
  } catch {
    return jsonError("BAD_REQUEST", "Could not read the uploaded file.", 400);
  }

  if (!file) {
    return jsonError("NO_FILE", "No file was uploaded.", 400);
  }

  const validationError = validateFile({
    name: file.name,
    size: file.size,
    type: file.type,
  });
  if (validationError) {
    return jsonError(validationError.code, validationError.message, 400);
  }

  // Defensive second size check against the actual byte length.
  const arrayBuffer = await file.arrayBuffer();
  if (arrayBuffer.byteLength > MAX_FILE_SIZE_BYTES) {
    return jsonError("TOO_LARGE", "This file is larger than the 5 MB limit.", 400);
  }
  const bytes = new Uint8Array(arrayBuffer);

  // --- stream analysis as SSE (with dedup cache) ---------------------------
  const store = getAnalysisStore();
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of runAnalysisWithCache(bytes, store)) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        }
      } catch {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              type: "error",
              code: "UNEXPECTED",
              message: "Analysis failed unexpectedly. Please try again.",
            })}\n\n`,
          ),
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

export function GET() {
  return jsonError("METHOD_NOT_ALLOWED", "Use POST to scan a resume.", 405);
}
