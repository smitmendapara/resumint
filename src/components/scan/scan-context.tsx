"use client";

import * as React from "react";
import { useResumeScan, type UseResumeScan } from "@/components/scan/use-resume-scan";

const ScanContext = React.createContext<UseResumeScan | null>(null);

export function ScanProvider({ children }: { children: React.ReactNode }) {
  const scan = useResumeScan();
  return <ScanContext.Provider value={scan}>{children}</ScanContext.Provider>;
}

/**
 * Access the shared scan state. Returns null when used outside a ScanProvider
 * (e.g. on the privacy page), so consumers can fall back to plain navigation.
 */
export function useScanContext(): UseResumeScan | null {
  return React.useContext(ScanContext);
}
