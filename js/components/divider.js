import { h } from "../dom.js";
import { applyStyleProps, classes, cssProps, numToMs } from "../utils/style.js";

const styles = { divider: "dvd-divider", line: "dvd-line", notch: "dvd-notch" };

export function createDivider({
  lineWidth = "100%",
  lineHeight = "0.125rem",
  notchWidth = "90px",
  notchHeight = "10px",
  collapseDelay = 0,
  collapsed = false,
  className = undefined,
  style = undefined,
  attrs = undefined,
} = {}) {
  const lineEl = h("div", { class: styles.line, "data-collapsed": `${collapsed}` });
  const notchEl = h("div", {
    class: styles.notch,
    "data-collapsed": `${collapsed}`,
    style: cssProps({ collapseDelay: numToMs(collapseDelay + 160) }),
  });
  const el = h(
    "div",
    {
      class: classes(styles.divider, className),
      ...attrs,
    },
    lineEl,
    notchEl,
  );
  applyStyleProps(
    el,
    cssProps(
      {
        lineWidth: lineWidth,
        lineHeight: lineHeight,
        notchWidth: notchWidth,
        notchHeight: notchHeight,
        collapseDelay: numToMs(collapseDelay),
      },
      style,
    ),
  );

  return {
    el,
    destroy() {},
    setCollapsed(next) {
      lineEl.dataset.collapsed = `${next}`;
      notchEl.dataset.collapsed = `${next}`;
    },
  };
}
