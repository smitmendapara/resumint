/**
 * Shared file-upload validation.
 *
 * These rules run on BOTH the client (fast feedback) and the server (source of
 * truth / security boundary). Keeping them in one module means the two can never
 * disagree. See Phase 2 (client) and Phase 5 (server API).
 */

import {
  ACCEPTED_EXTENSIONS,
  ACCEPTED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
  MAX_FILE_SIZE_LABEL,
} from "@/lib/config/constants";

export type FileValidationCode =
  | "EMPTY_FILE"
  | "TOO_LARGE"
  | "INVALID_EXTENSION"
  | "INVALID_MIME";

export interface FileValidationError {
  code: FileValidationCode;
  message: string;
}

/** Minimal shape we need to validate — works for both `File` and server input. */
export interface ValidatableFile {
  name: string;
  size: number;
  type: string;
}

function hasAcceptedExtension(name: string): boolean {
  const lower = name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function hasAcceptedMime(type: string): boolean {
  // Some browsers/OSes send an empty MIME type for drag-drop; the extension
  // check is the backstop in that case, and the server re-checks magic bytes.
  if (!type) return true;
  return (ACCEPTED_MIME_TYPES as readonly string[]).includes(type);
}

/**
 * Validate a file's metadata (name, size, MIME). Returns the first error found,
 * or `null` if the file passes all checks.
 *
 * NOTE: this validates metadata only. The server additionally verifies the PDF
 * magic bytes (`%PDF-`) and parse-ability — metadata can be spoofed.
 */
export function validateFile(
  file: ValidatableFile,
): FileValidationError | null {
  if (!hasAcceptedExtension(file.name)) {
    return {
      code: "INVALID_EXTENSION",
      message: "Only PDF files are supported. Please upload a .pdf file.",
    };
  }

  if (!hasAcceptedMime(file.type)) {
    return {
      code: "INVALID_MIME",
      message: "That file isn't a PDF. Please upload a valid PDF document.",
    };
  }

  if (file.size <= 0) {
    return {
      code: "EMPTY_FILE",
      message: "This file appears to be empty. Please choose another PDF.",
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      code: "TOO_LARGE",
      message: `This file is larger than ${MAX_FILE_SIZE_LABEL}. Please upload a smaller PDF.`,
    };
  }

  return null;
}

/** Human-readable file size, e.g. "1.4 MB". */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb < 10 ? 1 : 0)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(mb < 10 ? 1 : 0)} MB`;
}
