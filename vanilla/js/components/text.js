import { h } from "../dom.js";
import { classes } from "../utils/style.js";

const styles = { text: "txt-text" };

export function createText({
  children = undefined,
  size = "m",
  as: Component = "span",
  align = "auto",
  weight = "auto",
  secondary = undefined,
  className = undefined,
  attrs = undefined,
} = {}) {
  const el = h(
    Component,
    {
      class: classes(styles.text, className),
      "data-align": align,
      "data-size": size,
      "data-weight": weight,
      ...(secondary ? { "data-secondary": "true" } : {}),
      ...attrs,
    },
    children,
  );
  return { el, destroy() {} };
}
