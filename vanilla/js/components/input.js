import { h, on } from "../dom.js";
import { applyStyleProps, classes, cssProps } from "../utils/style.js";
import { createIcon } from "./icon.js";
import { createTextArea } from "./text-area.js";
import { createTransition } from "./transition.js";
import { createVisuallyHidden } from "./visually-hidden.js";

const styles = {
  container: "inp-container",
  content: "inp-content",
  input: "inp-input",
  underline: "inp-underline",
  label: "inp-label",
  error: "inp-error",
  errorMessage: "inp-errorMessage",
};

let idCounter = 0;

export function createInput({
  id = undefined,
  label,
  value = undefined,
  multiline = undefined,
  className = undefined,
  style = undefined,
  error = undefined,
  onBlur = undefined,
  onChange = undefined,
  onInvalid = undefined,
  onKeyDown = undefined,
  autoComplete = undefined,
  required = undefined,
  maxLength = undefined,
  type = undefined,
  name = undefined,
  hintId = undefined,
  enterKeyHint = undefined,
  spellCheck = undefined,
  attrs = undefined,
} = {}) {
  let focused = false;
  let currentError = error;

  const generatedId = `:r${idCounter++}:`;
  const inputId = id || `${generatedId}input`;
  const labelId = `${inputId}-label`;
  const errorId = `${inputId}-error`;

  const labelEl = h(
    "label",
    {
      class: styles.label,
      "data-focused": "false",
      "data-filled": `${!!value}`,
      id: labelId,
      for: inputId,
    },
    label,
    required
      ? [
          h("span", { "aria-hidden": "true" }, " *"),
          createVisuallyHidden({ children: " (required)" }).el,
        ]
      : undefined,
  );

  const underlineEl = h("div", { class: styles.underline, "data-focused": "false" });

  const fieldAttrs = {
    class: styles.input,
    id: inputId,
    "aria-labelledby": labelId,
    ...(autoComplete ? { autocomplete: autoComplete } : {}),
    ...(required ? { required: true } : {}),
    ...(maxLength !== undefined ? { maxlength: `${maxLength}` } : {}),
    ...(name ? { name } : {}),
    ...(enterKeyHint ? { enterkeyhint: enterKeyHint } : {}),
    ...(spellCheck !== undefined ? { spellcheck: `${spellCheck}` } : {}),
  };

  let inputEl;
  let textAreaHandle = null;
  if (multiline) {
    textAreaHandle = createTextArea({
      attrs: fieldAttrs,
      value,
      onChange,
    });
    inputEl = textAreaHandle.el;
  } else {
    inputEl = h("input", {
      ...fieldAttrs,
      ...(type ? { type } : {}),
    });
    if (value !== undefined) inputEl.value = value;
  }

  const contentEl = h("div", { class: styles.content }, labelEl, inputEl, underlineEl);

  const containerEl = h(
    "div",
    {
      class: classes(styles.container, className),
      "data-error": `${!!error}`,
      ...attrs,
    },
    contentEl,
  );
  if (style) applyStyleProps(containerEl, style);

  // Error region (Transition, unmount, timeout = durationM 400ms)
  const errorIcon = createIcon({ icon: "error", attrs: { "aria-hidden": "true" } });
  const errorTextNode = document.createTextNode(error ?? "");
  const errorMessageEl = h("div", { class: styles.errorMessage }, errorIcon.el, errorTextNode);
  let errorEl = null;

  const errorTransition = createTransition({
    in: !!error,
    unmount: true,
    timeout: 400,
    parent: containerEl,
    render: ({ nodeRef }) => {
      errorEl = h(
        "div",
        {
          class: styles.error,
          "data-visible": "false",
          id: errorId,
          role: "alert",
          "aria-live": "polite",
        },
        errorMessageEl,
      );
      nodeRef.current = errorEl;
      return errorEl;
    },
    update: ({ visible }) => {
      if (!errorEl) return;
      errorEl.dataset.visible = `${visible}`;
      applyStyleProps(errorEl, {
        "--height": visible ? `${errorMessageEl.getBoundingClientRect().height}px` : "0px",
      });
    },
  });

  function updateDescribedBy() {
    const describedBy = [currentError ? errorId : undefined, hintId].filter(Boolean).join(" ");
    if (describedBy) inputEl.setAttribute("aria-describedby", describedBy);
    else inputEl.removeAttribute("aria-describedby");
    if (currentError) inputEl.setAttribute("aria-invalid", "true");
    else inputEl.removeAttribute("aria-invalid");
  }
  updateDescribedBy();

  function setFocused(next) {
    focused = next;
    labelEl.dataset.focused = `${focused}`;
    underlineEl.dataset.focused = `${focused}`;
  }

  const offFocus = on(inputEl, "focus", () => setFocused(true));
  const offBlur = on(inputEl, "blur", (event) => {
    setFocused(false);
    if (onBlur) onBlur(event);
  });
  const offInput = multiline
    ? null
    : on(inputEl, "input", (event) => {
        labelEl.dataset.filled = `${!!event.target.value}`;
        onChange?.(event);
      });
  if (multiline) {
    // TextArea's own input handler calls onChange; mirror filled state there.
    var offFilled = on(inputEl, "input", (event) => {
      labelEl.dataset.filled = `${!!event.target.value}`;
    });
  }
  const offKeyDown = onKeyDown ? on(containerEl, "keydown", onKeyDown) : null;
  const offInvalid = onInvalid ? on(inputEl, "invalid", onInvalid) : null;

  return {
    el: containerEl,
    inputEl,
    destroy() {
      offFocus();
      offBlur();
      offInput?.();
      if (typeof offFilled !== "undefined") offFilled?.();
      offKeyDown?.();
      offInvalid?.();
      errorTransition.destroy();
      errorIcon.destroy();
      textAreaHandle?.destroy();
    },
    setError(next) {
      currentError = next;
      errorTextNode.textContent = next ?? "";
      containerEl.dataset.error = `${!!next}`;
      updateDescribedBy();
      errorTransition.setIn(!!next);
    },
  };
}
