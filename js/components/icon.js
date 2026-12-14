import { h } from "../dom.js";
import { siteUrl } from "../config.js";
import { classes } from "../utils/style.js";

const styles = { icon: "ico-icon" };

export function createIcon({
  icon,
  className = undefined,
  size = undefined,
  attrs = undefined,
} = {}) {
  const el = h(
    "svg",
    {
      "aria-hidden": "true",
      focusable: "false",
      class: classes(styles.icon, className),
      width: size || 24,
      height: size || 24,
      ...attrs,
    },
    h("use", { href: siteUrl(`assets/icons.svg#${icon}`) }),
  );
  return { el, destroy() {} };
}
