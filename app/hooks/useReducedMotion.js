import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const mediaQuery = typeof window === "undefined" ? null : window.matchMedia(QUERY);

function subscribe(onChange) {
  mediaQuery?.addEventListener("change", onChange);
  return () => mediaQuery?.removeEventListener("change", onChange);
}

function getSnapshot() {
  return mediaQuery?.matches ?? false;
}

function getServerSnapshot() {
  return false;
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
