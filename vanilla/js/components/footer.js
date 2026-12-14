import { h } from "../dom.js";
import { config } from "../config.js";
import { classes } from "../utils/style.js";
import { createText } from "./text.js";

const styles = { footer: "ft-footer", date: "ft-date" };

const currentYear = new Date().getFullYear();

export function createFooter({ className = undefined } = {}) {
  const date = h("span", { class: styles.date, translate: "no" }, `© ${currentYear} ${config.name}.`);
  const text = createText({ size: "caption", align: "center", children: [date] });
  const el = h("footer", { class: classes(styles.footer, className) }, text.el);
  return { el, destroy: text.destroy };
}
