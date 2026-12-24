"use client";

import { useSyncExternalStore } from "react";

// Returns false during SSR and the first client render, true thereafter.
// Used to defer client-only subtrees (e.g. Recharts' ResponsiveContainer, which
// measures the DOM) so server and client markup match and hydration is clean.
const emptySubscribe = () => () => {};

export function useMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
