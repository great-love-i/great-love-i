import { reducedMotionStore } from "./store.js";

// The original is a 3-page static MPA with full page loads; there is no
// client-side route switching to reproduce. This module carries only the
// hash-scroll behaviour (formerly useScrollToHash) that navbar/intro use.
// One active listener only. Rapid nav clicks must not leak the old one.
let activeCleanup = null;

function removeActive() {
  activeCleanup?.();
  activeCleanup = null;
}

export function scrollToHash(hash, onDone = undefined) {
  const reduceMotion = reducedMotionStore.get();
  const pathname = window.location.pathname;
  let scrollTimeout;
  let cancelled = false;

  removeActive();

  const id = hash.split("#")[1];
  const targetElement = document.getElementById(id);
  if (!targetElement) return () => {};

  const cleanup = () => {
    if (cancelled) return;
    cancelled = true;
    window.removeEventListener("scroll", handleScroll);
    clearTimeout(scrollTimeout);
    if (activeCleanup === cleanup) activeCleanup = null;
  };

  // scrollIntoView fires no scroll event when the target is already in
  // view, so complete immediately instead of waiting forever.
  const rect = targetElement.getBoundingClientRect();
  if (rect.top >= 0 && rect.bottom <= window.innerHeight) {
    targetElement.focus({ preventScroll: true });
    onDone?.();
    history.replaceState(null, "", `${pathname}#${id}`);
    return cleanup;
  }

  targetElement.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });

  const handleScroll = () => {
    clearTimeout(scrollTimeout);

    scrollTimeout = setTimeout(() => {
      cleanup();

      if (window.location.pathname === pathname) {
        targetElement.focus({ preventScroll: true });
        onDone?.();
        history.replaceState(null, "", `${pathname}#${id}`);
      }
    }, 50);
  };

  activeCleanup = cleanup;
  window.addEventListener("scroll", handleScroll);

  return cleanup;
}
