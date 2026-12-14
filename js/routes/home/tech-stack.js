import { h } from "../../dom.js";
import { createRevealSection, createSectionHeader } from "./section-shell.js";

const styles = {
  stack: "stack-stack",
  rows: "stack-rows",
  row: "stack-row",
  cardTitle: "stack-cardTitle",
  list: "stack-list",
  item: "stack-item",
  itemInner: "stack-itemInner",
};

const groups = [
  { label: "Programming Languages", items: ["Python", "C++", "C"] },
  { label: "Web Development", items: ["HTML", "CSS", "JavaScript"] },
  { label: "Version Control", items: ["Git", "GitHub"] },
  { label: "Virtualization", items: ["UTM", "VMware", "Oracle VirtualBox"] },
  {
    label: "Operating Systems",
    items: ["Windows 11", "macOS", "Kali Linux", "Parrot Security OS"],
  },
  {
    label: "Security Tools",
    items: ["Wireshark", "Nmap", "Metasploitable", "Cisco Packet Tracer"],
  },
  { label: "Code Editors", items: ["Dev-C++", "Sublime Text", "VS Code"] },
];

function createTechStackContent(api) {
  const header = createSectionHeader({
    titleId: api.titleId,
    index: "01",
    title: "Tech stack",
    description: "The languages and tools I use for coursework and personal projects.",
    api,
  });

  const rowsEl = h(
    "div",
    { class: styles.rows },
    groups.map((group, index) =>
      h(
        "div",
        {
          class: styles.row,
          "data-visible": "false",
          style: { transitionDelay: `${index * 120}ms` },
        },
        h("h3", { class: styles.cardTitle }, group.label),
        h(
          "ul",
          { class: styles.list },
          group.items.map((item) =>
            h("li", { class: styles.item }, h("span", { class: styles.itemInner }, item)),
          ),
        ),
      ),
    ),
  );

  const fragment = document.createDocumentFragment();
  fragment.append(header.el, rowsEl);

  return {
    el: fragment,
    className: styles.stack,
    destroy() {
      header.destroy();
    },
  };
}

// RevealSection wrapper (className known before children build).
export function createTechStackSection({ id }) {
  let built = null;
  const reveal = createRevealSection({
    id,
    className: styles.stack,
    children(api) {
      built = createTechStackContent(api);
      return built;
    },
  });
  return {
    el: reveal.el,
    setVisible: (v) => reveal.setVisible(v),
    destroy: () => reveal.destroy(),
  };
}
