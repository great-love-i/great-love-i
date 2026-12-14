import { h } from "../../dom.js";
import { createFooter } from "../../components/footer.js";
import { createIntro } from "./intro.js";
import { createProfileSection } from "./profile.js";
import { createTechStackSection } from "./tech-stack.js";
import { createEducationSection } from "./education.js";
import { createExperienceSection } from "./experience.js";
import { createContactSectionSection } from "./contact-section.js";

const styles = { home: "home-home", pageBackground: "home-pageBackground" };

export function createHome() {
  const intro = createIntro({ id: "intro", scrollIndicatorHidden: false });
  const sections = [
    { id: "intro", el: intro.el, handle: null },
    (() => {
      const s = createProfileSection({ id: "about" });
      return { id: "about", el: s.el, handle: s };
    })(),
    (() => {
      const s = createTechStackSection({ id: "stack" });
      return { id: "stack", el: s.el, handle: s };
    })(),
    (() => {
      const s = createEducationSection({ id: "education" });
      return { id: "education", el: s.el, handle: s };
    })(),
    (() => {
      const s = createExperienceSection({ id: "experience" });
      return { id: "experience", el: s.el, handle: s };
    })(),
    (() => {
      const s = createContactSectionSection({ id: "home-contact" });
      return { id: "home-contact", el: s.el, handle: s };
    })(),
  ];
  const footer = createFooter();

  const el = h(
    "div",
    { class: styles.home },
    h("div", { "aria-hidden": "true", class: styles.pageBackground }),
    intro.el,
    ...sections.slice(1).map((s) => s.el),
    footer.el,
  );

  let sectionObserver = null;
  let indicatorObserver = null;

  return {
    el,
    mount() {
      sectionObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const section = entry.target;
              observer.unobserve(section);
              if (section.id) {
                const found = sections.find((s) => s.id === section.id);
                found?.handle?.setVisible(true);
              }
            }
          });
        },
        { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
      );

      indicatorObserver = new IntersectionObserver(
        ([entry]) => {
          intro.setScrollIndicatorHidden(!entry.isIntersecting);
        },
        { rootMargin: "-100% 0px 0px 0px" },
      );

      sections.forEach((section) => {
        if (section.el) sectionObserver.observe(section.el);
      });
      indicatorObserver.observe(intro.el);
    },
    destroy() {
      sectionObserver?.disconnect();
      indicatorObserver?.disconnect();
      intro.destroy();
      sections.forEach((s) => s.handle?.destroy());
      footer.destroy();
    },
  };
}
