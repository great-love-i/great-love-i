import { h } from "../../dom.js";
import { createLink } from "../../components/link.js";
import { createRevealSection, createSectionHeader } from "./section-shell.js";

const styles = {
  education: "edu-education",
  rows: "edu-rows",
  row: "edu-row",
  label: "edu-label",
  value: "edu-value",
};

const entries = [
  { label: "Level", value: "Undergraduate" },
  {
    label: "Institution",
    value: "Lincoln International College",
    href: "https://licnepal.edu.np",
  },
  {
    label: "Program",
    value: "Bachelor of Computer Science Cyber Security & Network Technology (Hons)",
  },
  { label: "Started", value: "November 2025" },
  { label: "Career goal", value: "IAM (Identity and Access Management) professional" },
];

function createEducationContent(api) {
  const header = createSectionHeader({
    titleId: api.titleId,
    title: "Education",
    description:
      "I’m currently an undergraduate studying cyber security and networking. Coursework covers networks and systems, Linux and Windows Server administration, programming, databases, and security. It also includes maths, statistics, and professional skills.",
    api,
  });

  const links = [];
  const rowsEl = h(
    "dl",
    { class: styles.rows },
    entries.map((entry, index) => {
      let valueNode;
      if (entry.href) {
        const link = createLink({
          href: entry.href,
          children: [h("span", { translate: "no" }, entry.value)],
        });
        links.push(link);
        valueNode = link.el;
      } else {
        valueNode = entry.value;
      }
      return h(
        "div",
        {
          class: styles.row,
          "data-visible": "false",
          style: { transitionDelay: `${index * 60}ms` },
        },
        h("dt", { class: styles.label }, entry.label),
        h("dd", { class: styles.value }, valueNode),
      );
    }),
  );

  const fragment = document.createDocumentFragment();
  fragment.append(header.el, rowsEl);

  return {
    el: fragment,
    className: styles.education,
    destroy() {
      header.destroy();
      links.forEach((l) => l.destroy());
    },
  };
}

// RevealSection wrapper (className known before children build).
export function createEducationSection({ id }) {
  let built = null;
  const reveal = createRevealSection({
    id,
    className: styles.education,
    children(api) {
      built = createEducationContent(api);
      return built;
    },
  });
  return {
    el: reveal.el,
    setVisible: (v) => reveal.setVisible(v),
    destroy: () => reveal.destroy(),
  };
}
