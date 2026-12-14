import { h, on } from "./dom.js";
import { createBackToTop } from "./components/back-to-top.js";
import { createExternalLinkGuard } from "./components/external-link-guard.js";
import { createProgress } from "./components/progress.js";
import { createVisuallyHidden } from "./components/visually-hidden.js";
import { createNavbar } from "./layouts/navbar.js";
import { storedTheme, systemTheme, themeStore } from "./store.js";

const styles = { container: "root-container", skip: "root-skip" };

const THEME_STORAGE_KEY = "theme";

export function createApp(page) {
  const rootEl = document.getElementById("root");

  // Theme effect: apply resolved theme (inline pre-paint script already set
  // html[data-theme]; this keeps it in sync on toggle/storage/system changes).
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    // Theme color doesn't support oklch so I'm hard coding these hexes for now
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#2d2d2d" : "#F5F5F5");
    document
      .querySelector('meta[name="color-scheme"]')
      ?.setAttribute("content", storedTheme() ?? "light dark");
  }
  applyTheme(themeStore.get());
  const offTheme = themeStore.subscribe(applyTheme);

  // Stay in sync across tabs, and follow OS scheme changes while no
  // override is stored.
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const onStorage = (event) => {
    if (event.key === THEME_STORAGE_KEY) themeStore.set(storedTheme() ?? systemTheme());
  };
  const onSystemChange = () => {
    if (!storedTheme()) themeStore.set(systemTheme());
  };
  const offStorage = on(window, "storage", onStorage);
  const offSystem = on(mediaQuery, "change", onSystemChange);

  // Fallback where Speculation Rules are unsupported (Firefox/Safari):
  // prefetch cross-page links on hover/focus/touch. Same-page anchors,
  // external and mailto links are skipped; nothing fires on a
  // save-data or 2g connection.
  const supportsSpeculation =
    typeof HTMLScriptElement !== "undefined" &&
    typeof HTMLScriptElement.supports === "function" &&
    HTMLScriptElement.supports("speculationrules");
  const connection = navigator.connection;
  const constrained =
    connection?.saveData || connection?.effectiveType === "slow-2g" || connection?.effectiveType === "2g";
  const prefetched = new Set();
  function prefetchOnIntent(event) {
    const anchor = event.target?.closest?.("a[href]");
    if (!anchor) return;
    const url = new URL(anchor.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    const stripSlash = (pathname) =>
      pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
    if (stripSlash(url.pathname) === stripSlash(window.location.pathname)) return;
    if (prefetched.has(url.pathname)) return;
    prefetched.add(url.pathname);
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.as = "document";
    link.href = url.href;
    document.head.appendChild(link);
  }
  const prefetchEnabled = !supportsSpeculation && !constrained;
  const offPrefetchPointer = prefetchEnabled
    ? on(document, "pointerover", prefetchOnIntent, { passive: true })
    : () => {};
  const offPrefetchFocus = prefetchEnabled ? on(document, "focusin", prefetchOnIntent) : () => {};

  const progress = createProgress();
  const skipLink = createVisuallyHidden({
    showOnFocus: true,
    as: "a",
    className: styles.skip,
    attrs: { href: "#main-content" },
    children: "Skip to main content",
  });
  const navbar = createNavbar();
  const mainEl = h(
    "main",
    { id: "main-content", class: styles.container, tabindex: "-1" },
    page.el,
  );
  const backToTop = createBackToTop();
  const externalLinkGuard = createExternalLinkGuard();

  rootEl.append(progress.el, skipLink.el, navbar.el, mainEl, backToTop.el, externalLinkGuard.el);

  navbar.mount?.();
  page.mount?.();

  let destroyed = false;
  return {
    el: rootEl,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      offTheme();
      offStorage();
      offSystem();
      offPrefetchPointer();
      offPrefetchFocus();
      progress.destroy();
      skipLink.destroy();
      navbar.destroy();
      backToTop.destroy();
      externalLinkGuard.destroy();
      page.destroy();
    },
  };
}
