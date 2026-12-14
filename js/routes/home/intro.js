import { h, on } from "../../dom.js";
import { config, siteUrl } from "../../config.js";
import { createButton } from "../../components/button.js";
import { createDecoderText } from "../../components/decoder-text.js";
import { createHeading } from "../../components/heading.js";
import { createSection } from "../../components/section.js";
import { createTransition } from "../../components/transition.js";
import { createVisuallyHidden } from "../../components/visually-hidden.js";
import { scrollToHash } from "../../router.js";

const styles = {
  intro: "intro-intro",
  heroRow: "intro-heroRow",
  macbookWrap: "intro-macbookWrap",
  text: "intro-text",
  word: "intro-word",
  scrollIndicator: "intro-scrollIndicator",
  subline: "intro-subline",
  ctaRow: "intro-ctaRow",
  cta: "intro-cta",
  ctaSecondary: "intro-ctaSecondary",
  scrollLabel: "intro-scrollLabel",
};

export function createIntro({ id, scrollIndicatorHidden = undefined }) {
  const titleId = `${id}-title`;
  let destroyed = false;
  let sphereHandle = null;
  let macbookHandle = null;
  let idleId;
  let timeoutId;

  const decoder = createDecoderText({
    className: styles.word,
    text: config.name,
    start: false,
    delay: 200,
  });
  const heading = createHeading({
    level: 0,
    as: "h1",
    attrs: { "data-visible": "false", id: titleId },
    children: [decoder.el],
  });
  const sublineEl = h(
    "p",
    { class: styles.subline, "data-visible": "false" },
    "Bachelor of Computer Science (Cyber Security & Network Technology) student in Kathmandu",
  );

  function handleScrollClick(event) {
    // Modifier/middle clicks are explicit new-tab intent: pass through.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    scrollToHash(event.currentTarget.href);
  }

  const projectsButton = createButton({
    href: siteUrl("#experience"),
    className: styles.cta,
    onClick: handleScrollClick,
    children: "Projects",
  });
  const contactButton = createButton({
    href: siteUrl("#home-contact"),
    className: styles.ctaSecondary,
    onClick: handleScrollClick,
    children: "Contact",
  });

  const macbookWrapEl = h("div", { class: styles.macbookWrap });
  const heroRowEl = h(
    "div",
    { class: styles.heroRow },
    macbookWrapEl,
    h(
      "header",
      { class: styles.text },
      heading.el,
      sublineEl,
      h("div", { class: styles.ctaRow }, projectsButton.el, contactButton.el),
    ),
  );

  const scrollHidden = createVisuallyHidden({ children: "Scroll to about" });
  const scrollIndicatorEl = h(
    "a",
    {
      href: siteUrl("#about"),
      class: styles.scrollIndicator,
      "data-status": "exited",
      ...(scrollIndicatorHidden !== undefined ? { "data-hidden": `${scrollIndicatorHidden}` } : {}),
    },
    scrollHidden.el,
    h("span", { "aria-hidden": "true", class: styles.scrollLabel }, "Scroll"),
  );
  const offScrollClick = on(scrollIndicatorEl, "click", handleScrollClick);

  const section = createSection({
    className: styles.intro,
    as: "section",
    attrs: { id, "aria-labelledby": titleId, tabindex: "-1" },
  });
  const sectionEl = section.el;

  const transition = createTransition({
    in: true,
    timeout: 3000,
    parent: sectionEl,
    render: () => {
      const frag = document.createDocumentFragment();
      frag.append(heroRowEl, scrollIndicatorEl);
      return frag;
    },
    update: ({ visible, status }) => {
      heading.el.dataset.visible = `${visible}`;
      sublineEl.dataset.visible = `${visible}`;
      scrollIndicatorEl.dataset.status = status;
      decoder.setStart(visible);
    },
  });

  async function loadThree() {
    if (destroyed) return;
    // At stacked widths the MacBook is only a faint backdrop under the hero
    // text. Building its WebGL scene there costs GPU and battery for nothing
    // the visitor can read, so skip it below the wide breakpoint.
    const showMacBook = window.matchMedia("(min-width: 1041px)").matches;
    const sphereModule = await import("../../three/displacement-sphere.js");
    if (destroyed) return;
    sphereHandle = sphereModule.createDisplacementSphere();
    sectionEl.insertBefore(sphereHandle.el, heroRowEl);
    if (!showMacBook) return;
    const macbookModule = await import("../../three/macbook.js");
    if (destroyed) return;
    macbookHandle = macbookModule.createMacBook({
      textureSrc: siteUrl("assets/macbook-terminal.webp"),
      alt: "MacBook showing a Kali Linux terminal with home networking lab commands: nmap scan, python port scanner, tcpdump, and ip route",
      decorative: false,
    });
    macbookWrapEl.append(macbookHandle.el);
  }

  // Defer the decorative sphere chunk until idle so hero text paints first
  const loadThreeSafe = () => {
    loadThree().catch(() => {});
  };
  if ("requestIdleCallback" in window) {
    idleId = window.requestIdleCallback(loadThreeSafe, { timeout: 1500 });
  } else {
    timeoutId = setTimeout(loadThreeSafe, 600);
  }

  return {
    el: sectionEl,
    destroy() {
      destroyed = true;
      if ("requestIdleCallback" in window) window.cancelIdleCallback(idleId);
      clearTimeout(timeoutId);
      offScrollClick();
      transition.destroy();
      decoder.destroy();
      heading.destroy();
      projectsButton.destroy();
      contactButton.destroy();
      scrollHidden.destroy();
      sphereHandle?.destroy();
      macbookHandle?.destroy();
      section.destroy();
    },
    setScrollIndicatorHidden(next) {
      scrollIndicatorEl.dataset.hidden = `${next}`;
    },
  };
}
