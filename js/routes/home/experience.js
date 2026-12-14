import { h } from "../../dom.js";
import { createText } from "../../components/text.js";
import { createRevealSection, createSectionHeader } from "./section-shell.js";

const styles = {
  experience: "exp-experience",
  list: "exp-list",
  entry: "exp-entry",
  entryHead: "exp-entryHead",
  entryTitle: "exp-entryTitle",
  tag: "exp-tag",
  tagInner: "exp-tagInner",
  entryText: "exp-entryText",
};

const entries = [
  {
    title: "Home networking lab",
    tag: "Independent practice",
    text: "Host discovery, routing tables, and packet capture on Kali Linux while I study TCP/IP, DNS, and HTTP.",
  },
  {
    title: "Programming coursework",
    tag: "Coursework",
    text: "Python, C++, and NASM assembly, from packet parsers and scanners to bare-metal hello-world programs.",
  },
  {
    title: "Security fundamentals",
    tag: "Coursework",
    text: "Learning information assurance, network security, and ethical hacking fundamentals alongside my degree modules.",
  },
  {
    title: "Identity & access management",
    tag: "Independent practice",
    text: "Who can access what, how sign-in is verified, and which tools enforce it.",
  },
  {
    title: "Linux environment",
    tag: "Daily environment",
    text: "Kali Linux is my daily environment for coursework and labs. I use Git and GitHub for project work.",
  },
];

function createExperienceContent(api) {
  const header = createSectionHeader({
    titleId: api.titleId,
    title: "Experience",
    description:
      "Coursework and self-learning outside class, mostly home labs and programming practice as I learn the basics.",
    api,
  });

  const texts = [];
  const listEl = h(
    "ul",
    { class: styles.list },
    entries.map((entry, index) => {
      const text = createText({ as: "p", className: styles.entryText, children: entry.text });
      texts.push(text);
      return h(
        "li",
        {
          class: styles.entry,
          "data-visible": "false",
          style: { transitionDelay: `${index * 60}ms` },
        },
        h(
          "div",
          { class: styles.entryHead },
          h("h3", { class: styles.entryTitle }, entry.title),
          h("span", { class: styles.tag }, h("span", { class: styles.tagInner }, entry.tag)),
        ),
        text.el,
      );
    }),
  );

  const fragment = document.createDocumentFragment();
  fragment.append(header.el, listEl);

  return {
    el: fragment,
    className: styles.experience,
    destroy() {
      header.destroy();
      texts.forEach((t) => t.destroy());
    },
  };
}

// RevealSection wrapper (className known before children build).
export function createExperienceSection({ id }) {
  let built = null;
  const reveal = createRevealSection({
    id,
    className: styles.experience,
    children(api) {
      built = createExperienceContent(api);
      return built;
    },
  });
  return {
    el: reveal.el,
    setVisible: (v) => reveal.setVisible(v),
    destroy: () => reveal.destroy(),
  };
}
