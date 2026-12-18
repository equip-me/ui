"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// Browser-only state (session, persisted theme) is unavailable during SSR.
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
