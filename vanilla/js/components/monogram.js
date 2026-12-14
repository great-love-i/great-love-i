import { h } from "../dom.js";
import { classes } from "../utils/style.js";

const styles = { monogram: "mono-monogram", highlight: "mono-highlight" };

export function createMonogram({
  highlight = undefined,
  className = undefined,
  attrs = undefined,
} = {}) {
  const textAttrs = {
    x: "0",
    y: "24",
    "font-size": "26",
    "font-weight": "700",
    "font-family": "Inter, sans-serif",
  };
  const el = h(
    "svg",
    {
      "aria-hidden": "true",
      focusable: "false",
      class: classes(styles.monogram, className),
      width: "48",
      height: "29",
      viewBox: "0 0 48 29",
      ...attrs,
    },
    h("text", textAttrs, "S_"),
    highlight ? h("text", { ...textAttrs, class: styles.highlight }, "S_") : undefined,
  );
  return { el, destroy() {} };
}
