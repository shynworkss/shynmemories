"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Returns `fallback` during SSR and initial hydration to avoid mismatches,
 * then switches to `window.location.origin` on the client.
 */
export function useClientOrigin(fallback = ""): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => fallback
  );
}
