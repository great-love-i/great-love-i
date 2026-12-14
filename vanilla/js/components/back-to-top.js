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
      // Contact and 404 have no #intro; move focus before the button hides itself.
      const focusTarget = document.getElementById("intro") || document.getElementById("main-content");
      focusTarget?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: reducedMotionStore.get() ? "auto" : "smooth" });
    },
  });

  function render() {
    button.el.dataset.visible = `${visible}`;
    if (visible) {
      button.el.removeAttribute("aria-hidden");
      button.el.removeAttribute("tabindex");
    } else {
      button.el.setAttribute("aria-hidden", "true");
      button.el.setAttribute("tabindex", "-1");
    }
  }

  function onScroll() {
    visible = window.scrollY > SHOW_AFTER;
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
