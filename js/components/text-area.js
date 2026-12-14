import { h, on } from "../dom.js";
import { applyStyleProps, classes, cssProps } from "../utils/style.js";

const styles = { textarea: "ta-textarea" };

export function createTextArea({
  className = undefined,
  resize = "none",
  value = undefined,
  onChange = undefined,
  minRows = 1,
  maxRows = undefined,
  enterKeyHint = undefined,
  spellCheck = undefined,
  attrs = undefined,
} = {}) {
  let rows = minRows;
  let textareaDimensions;

  const { class: attrsClass, ...restAttrs } = attrs ?? {};
  const el = h("textarea", {
    class: classes(styles.textarea, className, attrsClass),
    rows: `${rows}`,
    ...(enterKeyHint ? { enterkeyhint: enterKeyHint } : {}),
    ...(spellCheck !== undefined ? { spellcheck: `${spellCheck}` } : {}),
    ...restAttrs,
  });
  if (value !== undefined) el.value = value;
  applyStyleProps(el, cssProps({ resize }));

  function measure() {
    const style = getComputedStyle(el);
    // Computed line-height can be "normal". Fall back to 1.6 of font size.
    const lineHeight = parseInt(style.lineHeight, 10) || (parseFloat(style.fontSize) || 16) * 1.6;
    const paddingHeight = parseInt(style.paddingTop, 10) + parseInt(style.paddingBottom, 10);
    textareaDimensions = { lineHeight, paddingHeight };
  }

  function handleChange(event) {
    onChange?.(event);

    if (!textareaDimensions) measure();
    const { lineHeight, paddingHeight } = textareaDimensions;
    const previousRows = event.target.rows;
    event.target.rows = minRows;

    const currentRows = ~~((event.target.scrollHeight - paddingHeight) / lineHeight);

    if (currentRows === previousRows) {
      event.target.rows = currentRows;
    }

    if (maxRows && currentRows >= maxRows) {
      event.target.rows = maxRows;
      event.target.scrollTop = event.target.scrollHeight;
    }

    rows = maxRows && currentRows > maxRows ? maxRows : currentRows;
    el.rows = rows;
  }

  const offChange = on(el, "input", handleChange);

  return {
    el,
    destroy() {
      offChange();
    },
  };
}
