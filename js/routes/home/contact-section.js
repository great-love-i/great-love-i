import { h } from "../../dom.js";
import { config, siteUrl } from "../../config.js";
import { createButton } from "../../components/button.js";
import { socialLinks } from "../../layouts/nav-data.js";
import { createRevealSection, createSectionHeader } from "./section-shell.js";

const styles = {
  contact: "csec-contact",
  content: "csec-content",
  description: "csec-description",
  actions: "csec-actions",
  socials: "csec-socials",
  emailLink: "csec-emailLink",
};

function createContactSectionContent(api) {
  const header = createSectionHeader({
    titleId: api.titleId,
    index: "04",
    title: "Contact",
    description:
      "I am open to collaborating on coursework projects and open-source work. If you have a project in mind or want to talk, send me a message.",
    descriptionClassName: styles.description,
    api,
  });

  const messageButton = createButton({
    href: siteUrl("contact"),
    icon: "send",
    children: "Send me a message",
  });
  const emailLinkEl = h(
    "a",
    { class: styles.emailLink, href: `mailto:${config.email}` },
    h("span", { translate: "no" }, config.email),
  );
  const actionsEl = h(
    "div",
    { class: styles.actions, "data-visible": "false" },
    messageButton.el,
    emailLinkEl,
  );

  const socialButtons = socialLinks.map(({ label, url, icon }) =>
    createButton({
      secondary: true,
      href: url,
      icon,
      children: [h("span", { translate: "no" }, label)],
    }),
  );
  const socialsEl = h(
    "div",
    { class: styles.socials, "data-visible": "false" },
    socialButtons.map((b) => b.el),
  );

  const fragment = document.createDocumentFragment();
  fragment.append(header.el, actionsEl, socialsEl);

  return {
    el: fragment,
    className: styles.contact,
    contentClassName: styles.content,
    destroy() {
      header.destroy();
      messageButton.destroy();
      socialButtons.forEach((b) => b.destroy());
    },
  };
}

// RevealSection wrapper (className known before children build).
export function createContactSectionSection({ id }) {
  let built = null;
  const reveal = createRevealSection({
    id,
    className: styles.contact, contentClassName: styles.content,
    children(api) {
      built = createContactSectionContent(api);
      return built;
    },
  });
  return {
    el: reveal.el,
    setVisible: (v) => reveal.setVisible(v),
    destroy: () => reveal.destroy(),
  };
}
