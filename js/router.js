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
  const search = window.location.search;
  let scrollTimeout;
  let cancelled = false;
  let handleScroll = () => {};
  let interrupt;

  removeActive();

  const id = hash.split("#")[1];
  const targetElement = document.getElementById(id);
  if (!targetElement) return () => {};

  const cleanup = () => {
    if (cancelled) return;
    cancelled = true;
    window.removeEventListener("scroll", handleScroll);
    if (interrupt) {
      window.removeEventListener("wheel", interrupt);
      window.removeEventListener("touchstart", interrupt);
      window.removeEventListener("pointerdown", interrupt);
    }
    clearTimeout(scrollTimeout);
    if (activeCleanup === cleanup) activeCleanup = null;
  };

  // scrollIntoView fires no scroll event when the target is already in
  // view, so complete immediately instead of waiting forever.
  const rect = targetElement.getBoundingClientRect();
  if (rect.top >= 0 && rect.bottom <= window.innerHeight) {
    targetElement.focus({ preventScroll: true });
    onDone?.();
    history.replaceState(null, "", `${pathname}${search}#${id}`);
    return cleanup;
  }

  targetElement.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });

  handleScroll = () => {
    clearTimeout(scrollTimeout);

    scrollTimeout = setTimeout(() => {
      cleanup();

      if (window.location.pathname === pathname) {
        targetElement.focus({ preventScroll: true });
        onDone?.();
        history.replaceState(null, "", `${pathname}${search}#${id}`);
      }
    }, 50);
  };

  // User grabs scroll back mid-animation: stop without focus/hash write.
  interrupt = () => cleanup();

  activeCleanup = cleanup;
  window.addEventListener("scroll", handleScroll);
  window.addEventListener("wheel", interrupt, { passive: true });
  window.addEventListener("touchstart", interrupt, { passive: true });
  window.addEventListener("pointerdown", interrupt);

  return cleanup;
}
