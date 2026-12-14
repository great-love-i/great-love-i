import { h } from "../dom.js";
import { siteUrl } from "../config.js";
import { createButton } from "../components/button.js";
import { createDecoderText } from "../components/decoder-text.js";
import { createHeading } from "../components/heading.js";
import { createText } from "../components/text.js";
import { createTransition } from "../components/transition.js";

const styles = {
  page: "err-page",
  videoContainer: "err-videoContainer",
  details: "err-details",
  text: "err-text",
  title: "err-title",
  subheading: "err-subheading",
  description: "err-description",
  button: "err-button",
  errorPanel: "err-errorPanel",
  errorPanelCode: "err-errorPanelCode",
  errorPanelLine: "err-errorPanelLine",
  links: "err-links",
};

export function createError({ error }) {
  const getMessage = () => {
    switch (error.status) {
      case 404:
        return {
          summary: "Page not found",
          message:
            "This page could not be found. The address may be wrong, or the page may have moved. Try the homepage, the experience section, or the contact page.",
        };
      default:
        return {
          summary: "Something went wrong",
          message:
            "Something went wrong on this page. Try the homepage instead, or contact me if the problem keeps happening.",
        };
    }
  };

  const { summary, message } = getMessage();

  const decoder = createDecoderText({ text: summary, start: false, delay: 300 });

  const title = createHeading({
    level: 0,
    weight: "bold",
    className: styles.title,
    attrs: { "data-visible": "false" },
    children: `${error.status}`,
  });
  const subheading = createHeading({
    level: 4,
    as: "h2",
    className: styles.subheading,
    attrs: { "data-visible": "false" },
    children: [decoder.el],
  });
  const description = createText({
    as: "p",
    className: styles.description,
    attrs: { "data-visible": "false" },
    children: message,
  });
  const backButton = createButton({
    secondary: true,
    iconHoverShift: true,
    className: styles.button,
    href: siteUrl(""),
    icon: "chevron-right",
    attrs: { "data-visible": "false" },
    children: "Back to homepage",
  });
  const experienceButton = createButton({
    secondary: true,
    iconHoverShift: true,
    href: siteUrl("#experience"),
    icon: "chevron-right",
    children: "View experience",
  });
  const contactButton = createButton({
    secondary: true,
    iconHoverShift: true,
    href: siteUrl("contact"),
    icon: "chevron-right",
    children: "Contact",
  });

  const detailsEl = h(
    "div",
    { class: styles.details },
    h(
      "div",
      { class: styles.text },
      title.el,
      subheading.el,
      description.el,
      backButton.el,
      h("div", { class: styles.links }, experienceButton.el, contactButton.el),
    ),
  );

  const videoContainerEl = h(
    "div",
    { class: styles.videoContainer, "data-visible": "false" },
    h(
      "div",
      { class: styles.errorPanel, "aria-hidden": "true" },
      h("span", { class: styles.errorPanelCode }, `${error.status}`),
      h("span", { class: styles.errorPanelLine }, error.status === 404 ? "page not found" : "access denied"),
    ),
  );

  // Transition render returns a fragment in React; vanilla uses a wrapper
  // that is registered as the transition root and replaced by its children.
  // Simpler: build section directly and let update sync data-visible.
  const sectionEl = h("section", { class: styles.page });

  const transition = createTransition({
    in: true,
    parent: sectionEl,
    render: () => {
      const frag = document.createDocumentFragment();
      frag.append(detailsEl, videoContainerEl);
      // createTransition expects an Element for nodeRef/append; return the
      // details element's parent substitute: append manually below.
      return frag;
    },
    update: ({ visible }) => {
      for (const node of [title.el, subheading.el, description.el, backButton.el, videoContainerEl]) {
        node.dataset.visible = `${visible}`;
      }
      decoder.setStart(visible);
    },
  });

  // createTransition appended the fragment (DocumentFragment append moves
  // children into sectionEl). el is the fragment; fine for teardown.
  void transition;

  return {
    el: sectionEl,
    destroy() {
      transition.destroy();
      decoder.destroy();
      title.destroy();
      subheading.destroy();
      description.destroy();
      backButton.destroy();
      experienceButton.destroy();
      contactButton.destroy();
    },
  };
}
