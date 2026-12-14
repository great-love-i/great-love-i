import { h } from "../dom.js";
import { classes } from "../utils/style.js";
import { externalUrl } from "../utils/url.js";
import { createVisuallyHidden } from "./visually-hidden.js";

const styles = { link: "lnk-link" };

export function createLink({
  rel = undefined,
  target = undefined,
  children = undefined,
  secondary = undefined,
  className = undefined,
  href,
  attrs = undefined,
} = {}) {
  const isExternal = href ? externalUrl(href, window.location.href) !== null : false;
  const relValue = rel || (isExternal ? "noreferrer noopener" : undefined);
  const targetValue = target || (isExternal ? "_blank" : undefined);

  const hiddenHandle = targetValue === "_blank" ? createVisuallyHidden({ children: " (opens in new tab)" }) : null;

  const el = h(
    "a",
    {
      class: classes(styles.link, className),
      ...(secondary ? { "data-secondary": "true" } : {}),
      ...(relValue ? { rel: relValue } : {}),
      href,
      ...(targetValue ? { target: targetValue } : {}),
      ...attrs,
    },
    children,
    hiddenHandle,
  );
  return {
    el,
    destroy() {
      hiddenHandle?.destroy();
    },
  };
}
