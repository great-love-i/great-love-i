import { h, on } from "../dom.js";
import { classes } from "../utils/style.js";
import { externalUrl } from "../utils/url.js";
import { createIcon } from "./icon.js";
import { createVisuallyHidden } from "./visually-hidden.js";

const styles = { button: "btn-button", text: "btn-text", icon: "btn-icon" };

export function createButton({
  className = undefined,
  as = undefined,
  secondary = undefined,
  icon = undefined,
  iconHoverShift = undefined,
  iconOnly = undefined,
  children = undefined,
  rel = undefined,
  target = undefined,
  href = undefined,
  disabled = undefined,
  enterKeyHint = undefined,
  type = undefined,
  onClick = undefined,
  attrs = undefined,
} = {}) {
  const isExternal = href ? externalUrl(href, window.location.href) !== null : false;
  const defaultComponent = href ? "a" : "button";
  const Component = as || defaultComponent;
  const effectiveTarget = target || (isExternal ? "_blank" : undefined);

  const iconHandle = icon
    ? createIcon({
        className: styles.icon,
        icon,
        attrs: {
          "data-start": `${!iconOnly}`,
          ...(iconHoverShift ? { "data-shift": "true" } : {}),
        },
      })
    : null;

  const textEl = children !== undefined && children !== null ? h("span", { class: styles.text }, children) : null;

  const hiddenHandle =
    effectiveTarget === "_blank" && !iconOnly
      ? createVisuallyHidden({ children: " (opens in new tab)" })
      : null;

  const el = h(
    Component,
    {
      class: classes(styles.button, className),
      ...(iconOnly ? { "data-icon-only": "true" } : {}),
      ...(secondary ? { "data-secondary": "true" } : {}),
      ...(icon ? { "data-icon": icon } : {}),
      ...(href ? { href } : {}),
      ...((rel || (isExternal ? "noopener noreferrer" : undefined))
        ? { rel: rel || "noopener noreferrer" }
        : {}),
      ...(effectiveTarget ? { target: effectiveTarget } : {}),
      ...(type ? { type } : {}),
      ...(disabled ? { disabled: true } : {}),
      ...(disabled && href ? { "aria-disabled": "true", tabindex: "-1" } : {}),
      ...(enterKeyHint ? { enterkeyhint: enterKeyHint } : {}),
      ...attrs,
    },
    iconHandle,
    textEl,
    hiddenHandle,
  );

  const offClick = onClick ? on(el, "click", onClick) : null;

  return {
    el,
    textEl,
    destroy() {
      offClick?.();
      iconHandle?.destroy();
      hiddenHandle?.destroy();
    },
  };
}
