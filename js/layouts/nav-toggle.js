import { h } from "../dom.js";
import { createButton } from "../components/button.js";
import { createIcon } from "../components/icon.js";

const styles = { toggle: "ntog-toggle", inner: "ntog-inner", icon: "ntog-icon" };

export function createNavToggle({ menuOpen = false, onClick = undefined, attrs = undefined } = {}) {
  const menuIcon = createIcon({
    className: styles.icon,
    icon: "menu",
    attrs: { "data-menu": "true", "data-open": `${menuOpen}` },
  });
  const closeIcon = createIcon({
    className: styles.icon,
    icon: "close",
    attrs: { "data-close": "true", "data-open": `${menuOpen}` },
  });
  const inner = h("div", { class: styles.inner }, menuIcon.el, closeIcon.el);

  const button = createButton({
    iconOnly: true,
    className: styles.toggle,
    children: [inner],
    attrs: {
      "aria-label": menuOpen ? "Close menu" : "Open menu",
      "aria-expanded": `${menuOpen}`,
      ...(menuOpen ? { "aria-controls": "mobile-nav" } : {}),
      ...attrs,
    },
    onClick,
  });

  return {
    el: button.el,
    destroy() {
      button.destroy();
      menuIcon.destroy();
      closeIcon.destroy();
    },
    setMenuOpen(next) {
      button.el.setAttribute("aria-label", next ? "Close menu" : "Open menu");
      button.el.setAttribute("aria-expanded", `${next}`);
      if (next) button.el.setAttribute("aria-controls", "mobile-nav");
      else button.el.removeAttribute("aria-controls");
      menuIcon.el.dataset.open = `${next}`;
      closeIcon.el.dataset.open = `${next}`;
    },
  };
}
