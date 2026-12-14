import { h } from "../dom.js";
import { classes } from "../utils/style.js";

const styles = { section: "sec-section" };

export function createSection({
  as: Component = "div",
  children = undefined,
  className = undefined,
  attrs = undefined,
} = {}) {
  const el = h(Component, { class: classes(styles.section, className), ...attrs }, children);
  return { el, destroy() {} };
}
