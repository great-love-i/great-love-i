import { h } from "../dom.js";
import { classes } from "../utils/style.js";

const styles = { heading: "hdg-heading" };

export function createHeading({
  children = undefined,
  level = 1,
  as = undefined,
  align = "auto",
  weight = "medium",
  className = undefined,
  attrs = undefined,
} = {}) {
  const clampedLevel = Math.min(Math.max(level, 0), 5);
  const Component = as || `h${Math.max(clampedLevel, 1)}`;
  const el = h(
    Component,
    {
      class: classes(styles.heading, className),
      "data-align": align,
      "data-weight": weight,
      "data-level": `${clampedLevel}`,
      ...attrs,
    },
    children,
  );
  return { el, destroy() {} };
}
