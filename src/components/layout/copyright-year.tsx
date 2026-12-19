"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Renders the current year.
 *
 * Reading the current time during a Next.js prerender is disallowed under Cache
 * Components. `useSyncExternalStore` lets the server render a stable fallback
 * (no `new Date()` on the server) while the client reads the real year — without
 * a setState-in-effect or a hydration mismatch.
 */
export function CopyrightYear({ fallback = 2026 }: { fallback?: number }) {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => fallback,
  );
  return <>{year}</>;
}
