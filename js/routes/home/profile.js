import { h } from "../../dom.js";
import { siteUrl } from "../../config.js";
import { createButton } from "../../components/button.js";
import { createDivider } from "../../components/divider.js";
import { createLink } from "../../components/link.js";
import { createText } from "../../components/text.js";
import { createRevealSection, createSectionHeader } from "./section-shell.js";

const styles = {
  profile: "prof-profile",
  column: "prof-column",
  title: "prof-title",
  description: "prof-description",
  tag: "prof-tag",
  tagText: "prof-tagText",
  button: "prof-button",
};

function createProfileContent(api) {
  const divider = createDivider({
    notchWidth: "4rem",
    notchHeight: "0.5rem",
    collapsed: true,
    collapseDelay: 1000,
  });
  const header = createSectionHeader({
    titleId: api.titleId,
    title: "Hi there",
    titleClassName: styles.title,
    api,
  });
  const collegeLink = createLink({
    href: "https://licnepal.edu.np",
    children: [h("span", { translate: "no" }, "Lincoln International College")],
  });
  const githubLink = createLink({
    href: "https://github.com/great-love-i",
    children: [h("span", { translate: "no" }, "GitHub")],
  });
  const desc1 = createText({
    size: "l",
    as: "p",
    className: styles.description,
    attrs: { "data-visible": "false" },
    children: [
      "I’m Sumit, a Bachelor of Computer Science Cyber Security & Network Technology (Hons) student at ",
      collegeLink.el,
      " in Kathmandu. My coursework covers secure architectures, low-level systems, and network protocols: how they work, how they fail, and how to make them harder to break. My code and experiments are on ",
      githubLink.el,
      ".",
    ],
  });
  const desc2 = createText({
    size: "l",
    as: "p",
    className: styles.description,
    attrs: { "data-visible": "false" },
    children:
      "Alongside coursework, I am learning step by step — programming in Python and C++, Linux and networking labs at home, and how systems work underneath. If you are working on something open-source and want to collaborate, get in touch.",
  });
  const button = createButton({
    secondary: true,
    className: styles.button,
    href: siteUrl("contact"),
    icon: "send",
    attrs: { "data-visible": "false" },
    children: "Send me a message",
  });

  const offVisible = api.onVisibleChange((visible) => {
    divider.setCollapsed(!visible);
  });

  const el = h(
    "div",
    { class: styles.column },
    h(
      "div",
      { class: styles.tag, "aria-hidden": "true" },
      divider.el,
      h("div", { class: styles.tagText, "data-visible": "false" }, "About me"),
    ),
    header.el,
    desc1.el,
    desc2.el,
    button.el,
  );

  return {
    el,
    className: styles.profile,
    destroy() {
      offVisible();
      divider.destroy();
      header.destroy();
      collegeLink.destroy();
      githubLink.destroy();
      desc1.destroy();
      desc2.destroy();
      button.destroy();
    },
  };
}

// RevealSection wrapper (className known before children build).
export function createProfileSection({ id }) {
  let built = null;
  const reveal = createRevealSection({
    id,
    className: styles.profile,
    children(api) {
      built = createProfileContent(api);
      return built;
    },
  });
  return {
    el: reveal.el,
    setVisible: (v) => reveal.setVisible(v),
    destroy: () => reveal.destroy(),
  };
}
