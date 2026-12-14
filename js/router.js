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
  let handleScrollEnd = () => {};
  let interrupt;
  const startedAt = performance.now();

  removeActive();

  const id = hash.split("#")[1];
  const targetElement = document.getElementById(id);
  if (!targetElement) return () => {};

  const cleanup = () => {
    if (cancelled) return;
    cancelled = true;
    window.removeEventListener("scroll", handleScroll);
    window.removeEventListener("scrollend", handleScrollEnd);
    if (interrupt) {
      window.removeEventListener("wheel", interrupt);
      window.removeEventListener("touchstart", interrupt);
      window.removeEventListener("pointerdown", interrupt);
    }
    clearTimeout(scrollTimeout);
    if (activeCleanup === cleanup) activeCleanup = null;
  };

  const finish = () => {
    cleanup();

    if (window.location.pathname === pathname) {
      targetElement.focus({ preventScroll: true });
      onDone?.();
      history.replaceState(null, "", `${pathname}${search}#${id}`);
    }
  };

  // scrollIntoView aligns the element top to the scrollport top minus
  // scroll-padding. A tall target already aligned there fires no scroll
  // event, and a short target already fully visible needs no scroll at all.
  const nearTarget = () => {
    const rect = targetElement.getBoundingClientRect();
    const pad =
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    return (
      Math.abs(rect.top - pad) <= 16 ||
      (rect.top >= 0 && rect.bottom <= window.innerHeight)
    );
  };

  if (nearTarget()) {
    targetElement.focus({ preventScroll: true });
    onDone?.();
    history.replaceState(null, "", `${pathname}${search}#${id}`);
    return cleanup;
  }

  targetElement.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });

  // scrollend is authoritative where supported. The 50ms quiet check is the
  // fallback for browsers without it, but neither finishes away from the
  // target (a stalled animation must not steal focus mid-scroll); after 4s
  // finish anyway so a mis-measured alignment cannot hang the listeners.
  const checkSettled = () => {
    scrollTimeout = setTimeout(() => {
      if (cancelled) return;
      if (nearTarget() || performance.now() - startedAt > 4000) finish();
      else checkSettled();
    }, 50);
  };

  handleScroll = () => {
    clearTimeout(scrollTimeout);
    checkSettled();
  };

  handleScrollEnd = () => {
    if (cancelled) return;
    if (nearTarget() || performance.now() - startedAt > 4000) finish();
    else cleanup();
  };

  // User grabs scroll back mid-animation: stop without focus/hash write.
  interrupt = () => cleanup();

  activeCleanup = cleanup;
  window.addEventListener("scroll", handleScroll);
  window.addEventListener("scrollend", handleScrollEnd);
  window.addEventListener("wheel", interrupt, { passive: true });
  window.addEventListener("touchstart", interrupt, { passive: true });
  window.addEventListener("pointerdown", interrupt);

  return cleanup;
}
