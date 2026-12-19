"use client";

import * as React from "react";
import {
  CloudUpload,
  FileText,
  X,
  RefreshCw,
  AlertCircle,
  ScanLine,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { validateFile, formatFileSize } from "@/lib/validation/file";
import {
  FILE_INPUT_ACCEPT,
  MAX_FILE_SIZE_LABEL,
} from "@/lib/config/constants";

export interface ResumeUploaderProps {
  /** Called when the user confirms a valid file for scanning. */
  onScan?: (file: File) => void;
  /** External scanning state (drives the button + disables interactions). */
  isScanning?: boolean;
  className?: string;
}

export function ResumeUploader({
  onScan,
  isScanning = false,
  className,
}: ResumeUploaderProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [file, setFile] = React.useState<File | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const dragDepth = React.useRef(0);

  const acceptFiles = React.useCallback((files: FileList | null) => {
    setError(null);
    const next = files?.[0];
    if (!next) return;

    const validationError = validateFile(next);
    if (validationError) {
      setError(validationError.message);
      setFile(null);
      return;
    }
    setFile(next);
  }, []);

  const openPicker = () => inputRef.current?.click();

  const clearFile = () => {
    setFile(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current = 0;
    setIsDragging(false);
    if (isScanning) return;
    acceptFiles(e.dataTransfer.files);
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    if (isScanning) return;
    dragDepth.current += 1;
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current -= 1;
    if (dragDepth.current <= 0) {
      dragDepth.current = 0;
      setIsDragging(false);
    }
  };

  return (
    <div className={cn("w-full", className)}>
      <input
        ref={inputRef}
        type="file"
        accept={FILE_INPUT_ACCEPT}
        className="sr-only"
        aria-hidden
        tabIndex={-1}
        onChange={(e) => acceptFiles(e.target.files)}
      />

      {!file ? (
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload a PDF resume by dragging and dropping or browsing"
          aria-disabled={isScanning}
          onClick={isScanning ? undefined : openPicker}
          onKeyDown={(e) => {
            if (isScanning) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openPicker();
            }
          }}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          className={cn(
            "group relative flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors outline-none",
            "focus-visible:border-ring focus-visible:ring-ring/40 focus-visible:ring-4",
            isScanning
              ? "cursor-not-allowed opacity-60"
              : "cursor-pointer hover:border-foreground/30 hover:bg-muted/40",
            isDragging
              ? "border-foreground/40 bg-muted/60"
              : "border-border",
          )}
        >
          <span
            className={cn(
              "flex size-12 items-center justify-center rounded-full transition-colors",
              isDragging
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground group-hover:bg-foreground/5",
            )}
          >
            <CloudUpload className="size-6" aria-hidden />
          </span>

          <div className="space-y-1">
            <p className="text-sm font-medium">
              {isDragging
                ? "Drop your resume here"
                : "Drag & drop your resume, or click to browse"}
            </p>
            <p className="text-muted-foreground text-xs">
              PDF only · Max {MAX_FILE_SIZE_LABEL}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isScanning}
            onClick={(e) => {
              e.stopPropagation();
              openPicker();
            }}
          >
            Browse files
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="border-border bg-card flex items-center gap-3 rounded-xl border p-3">
            <span className="bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-lg">
              <FileText className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium" title={file.name}>
                {file.name}
              </p>
              <p className="text-muted-foreground text-xs">
                {formatFileSize(file.size)}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Remove file"
              disabled={isScanning}
              onClick={clearFile}
            >
              <X />
            </Button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              size="lg"
              className="flex-1"
              disabled={isScanning}
              onClick={() => onScan?.(file)}
            >
              {isScanning ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden />
                  Scanning…
                </>
              ) : (
                <>
                  <ScanLine aria-hidden />
                  Scan resume
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={isScanning}
              onClick={openPicker}
            >
              <RefreshCw aria-hidden />
              Replace
            </Button>
          </div>
        </div>
      )}

      {error ? (
        <p
          role="alert"
          className="text-destructive mt-3 flex items-center gap-1.5 text-sm"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      ) : (
        <p className="text-muted-foreground mt-3 flex items-center justify-center gap-1.5 text-xs">
          <ShieldCheck className="size-3.5 shrink-0" aria-hidden />
          Your resume is analyzed privately. We never share your file.
        </p>
      )}
    </div>
  );
}
