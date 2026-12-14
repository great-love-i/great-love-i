import { h } from "../dom.js";
import { themeStore, toggleTheme } from "../store.js";
import { createButton } from "../components/button.js";

const styles = { toggle: "ttog-toggle", svg: "ttog-svg", circle: "ttog-circle", mask: "ttog-mask", path: "ttog-path" };

let maskCounter = 0;

export function createThemeToggle({ attrs = undefined } = {}) {
  const id = `:rt${maskCounter++}:`;
  const maskId = `${id}theme-toggle-mask`;

  const svg = h(
    "svg",
    {
      "aria-hidden": "true",
      focusable: "false",
      class: styles.svg,
      width: "38",
      height: "38",
      viewBox: "0 0 38 38",
    },
    h(
      "defs",
      {},
      h(
        "mask",
        { id: maskId },
        h("circle", { class: styles.circle, "data-mask": "true", cx: "19", cy: "19", r: "13" }),
        h("circle", { class: styles.mask, cx: "25", cy: "14", r: "9" }),
      ),
    ),
    h("path", {
      class: styles.path,
      d: "M19 3v7M19 35v-7M32.856 11l-6.062 3.5M5.144 27l6.062-3.5M5.144 11l6.062 3.5M32.856 27l-6.062-3.5",
    }),
    h("circle", { class: styles.circle, mask: `url(#${maskId})`, cx: "19", cy: "19", r: "12" }),
  );

  const button = createButton({
    iconOnly: true,
    className: styles.toggle,
    children: [svg],
    attrs: {
      "aria-label": themeStore.get() === "dark" ? "Switch to light mode" : "Switch to dark mode",
      ...attrs,
    },
    onClick: () => toggleTheme(),
  });

  const offTheme = themeStore.subscribe((theme) => {
    button.el.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  });

  return {
    el: button.el,
    destroy() {
      offTheme();
      button.destroy();
    },
  };
}
