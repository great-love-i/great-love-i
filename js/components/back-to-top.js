import { h, on } from "../dom.js";
import { reducedMotionStore } from "../store.js";
import { createButton } from "./button.js";

const styles = { button: "btt-button" };

const SHOW_AFTER = 600;

export function createBackToTop() {
  let visible = false;

  const button = createButton({
    iconOnly: true,
    icon: "arrow-up",
    className: styles.button,
    attrs: {
      "data-visible": `${visible}`,
      "aria-label": "Back to top",
      "aria-hidden": "true",
      tabindex: "-1",
    },
    onClick: () => {
      // Focus the document start so Tab resumes at the top on every page.
      document.getElementById("main-content")?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: reducedMotionStore.get() ? "auto" : "smooth" });
    },
  });

  function render() {
    button.el.dataset.visible = `${visible}`;
    if (visible) {
      button.el.removeAttribute("aria-hidden");
      button.el.removeAttribute("tabindex");
    } else {
      // Hiding the focused element removes it from the accessibility tree.
      if (document.activeElement === button.el) {
        const main = document.getElementById("main-content");
        if (main) main.focus({ preventScroll: true });
        else button.el.blur();
      }
      button.el.setAttribute("aria-hidden", "true");
      button.el.setAttribute("tabindex", "-1");
    }
  }

  function onScroll() {
    const next = window.scrollY > SHOW_AFTER;
    if (next === visible) return;
    visible = next;
    render();
  }
  onScroll();
  const offScroll = on(window, "scroll", onScroll, { passive: true });

  return {
    el: button.el,
    destroy() {
      offScroll();
      button.destroy();
    },
  };
}
