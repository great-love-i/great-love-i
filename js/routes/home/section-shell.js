import { h, on } from "../../dom.js";
import { createDecoderText } from "../../components/decoder-text.js";
import { createDivider } from "../../components/divider.js";
import { createHeading } from "../../components/heading.js";
import { createSection } from "../../components/section.js";
import { createText } from "../../components/text.js";
import { createTransition } from "../../components/transition.js";

const styles = {
  content: "shell-content",
  title: "shell-title",
  description: "shell-description",
  index: "shell-index",
  indexNumber: "shell-indexNumber",
};

/**
 * Shared shell for the home sections below the hero: reveal-on-scroll
 * (or on focus), numbered index with divider, decoder heading, and an
 * optional description paragraph. Children receive the transition
 * visibility flag via api.onVisibleChange.
 */
export function createRevealSection({
  id,
  sectionRefEl = undefined,
  className = undefined,
  contentClassName = undefined,
  children,
}) {
  let visibleProp = false;
  let focused = false;
  const visibilityListeners = new Set();
  const titleId = `${id}-title`;

  function emitVisible(visible) {
    for (const fn of [...visibilityListeners]) fn(visible);
  }

  const api = {
    titleId,
    visible: false,
    onVisibleChange(fn) {
      visibilityListeners.add(fn);
      fn(api.visible);
      return () => visibilityListeners.delete(fn);
    },
  };

  let contentEl = null;
  let handles = [];

  const section = createSection({
    as: "section",
    className,
    attrs: {
      id,
      "aria-labelledby": titleId,
      tabindex: "-1",
      ...(sectionRefEl ? {} : {}),
    },
  });
  const sectionEl = section.el;

  const transition = createTransition({
    in: false,
    timeout: 0,
    parent: sectionEl,
    render: ({ nodeRef }) => {
      contentEl = h("div", { class: `${styles.content} ${contentClassName || ""}` });
      nodeRef.current = contentEl;
      const built = children(api);
      handles = Array.isArray(built) ? built : [built];
      for (const handle of handles.flat(Infinity)) {
        if (handle?.el) contentEl.append(handle.el);
      }
      return contentEl;
    },
    update: ({ visible }) => {
      api.visible = visible;
      contentEl
        ?.querySelectorAll("[data-visible]")
        .forEach((node) => {
          node.dataset.visible = `${visible}`;
        });
      emitVisible(visible);
    },
  });

  function syncTransition() {
    transition.setIn(visibleProp || focused);
  }

  const offFocus = on(sectionEl, "focusin", () => {
    focused = true;
    syncTransition();
  });
  const offBlur = on(sectionEl, "focusout", () => {
    focused = false;
    syncTransition();
  });

  return {
    el: sectionEl,
    destroy() {
      offFocus();
      offBlur();
      transition.destroy();
      section.destroy();
      for (const handle of handles.flat(Infinity)) handle?.destroy?.();
    },
    setVisible(next) {
      visibleProp = next;
      syncTransition();
    },
  };
}

export function createSectionHeader({
  titleId,
  index = undefined,
  title,
  description = undefined,
  descriptionClassName = undefined,
  titleClassName = undefined,
  api = undefined,
}) {
  const parts = [];
  let divider = null;
  let decoder = null;

  if (index) {
    divider = createDivider({
      notchWidth: "4rem",
      notchHeight: "0.5rem",
      collapsed: true,
      collapseDelay: 1000,
    });
    parts.push(
      h(
        "div",
        { "aria-hidden": "true", class: styles.index },
        divider.el,
        h("span", { class: styles.indexNumber, "data-visible": "false" }, index),
      ),
    );
  }

  decoder = createDecoderText({ text: title, start: false, delay: 500 });
  const heading = createHeading({
    level: 3,
    as: "h2",
    id: titleId,
    className: `${styles.title} ${titleClassName || ""}`,
    attrs: { "data-visible": "false", id: titleId },
    children: [decoder.el],
  });
  parts.push(heading.el);

  let descriptionHandle = null;
  if (description) {
    descriptionHandle = createText({
      size: "l",
      as: "p",
      className: `${styles.description} ${descriptionClassName || ""}`,
      attrs: { "data-visible": "false" },
      children: description,
    });
    parts.push(descriptionHandle.el);
  }

  const offVisible = api?.onVisibleChange?.((visible) => {
    divider?.setCollapsed(!visible);
    decoder.setStart(visible);
  });

  const fragment = document.createDocumentFragment();
  for (const part of parts) fragment.append(part);

  return {
    el: fragment,
    destroy() {
      offVisible?.();
      divider?.destroy();
      decoder.destroy();
      heading.destroy();
      descriptionHandle?.destroy();
    },
    setVisible(visible) {
      divider?.setCollapsed(!visible);
      decoder.setStart(visible);
    },
  };
}
