import { h } from "../dom.js";
import { classes } from "../utils/style.js";

const styles = { hidden: "vh-hidden" };

export function createVisuallyHidden({
  className = undefined,
  showOnFocus = undefined,
  as: Component = "span",
  children = undefined,
  visible = undefined,
  attrs = undefined,
} = {}) {
  const el = h(
    Component,
    {
      class: classes(styles.hidden, className),
      "data-hidden": `${!visible && !showOnFocus}`,
      ...(showOnFocus ? { "data-show-on-focus": "true" } : {}),
      ...attrs,
    },
    children,
  );
  return { el, destroy() {} };
}
