import { h, on } from "../dom.js";
import { config } from "../config.js";
import { createIcon } from "../components/icon.js";
import { createMonogram } from "../components/monogram.js";
import { createTransition } from "../components/transition.js";
import { scrollToHash } from "../router.js";
import { windowSizeStore } from "../store.js";
import { applyStyleProps, cssProps, media, msToNum, numToMs } from "../utils/style.js";
import { durationL, durationS } from "../utils/theme-tokens.js";
import { createNavToggle } from "./nav-toggle.js";
import { createThemeToggle } from "./theme-toggle.js";
import { navLinks, socialLinks } from "./nav-data.js";

const styles = {
  navbar: "nav-navbar",
  inner: "nav-inner",
  logo: "nav-logo",
  nav: "nav-nav",
  navList: "nav-navList",
  navLink: "nav-navLink",
  navIcons: "nav-navIcons",
  navIconLink: "nav-navIconLink",
  navIcon: "nav-navIcon",
  mobileNav: "nav-mobileNav",
  mobileNavLink: "nav-mobileNavLink",
};

function createNavbarIcons() {
  const icons = socialLinks.map(({ label, url, icon }) => {
    const iconHandle = createIcon({ className: styles.navIcon, icon, attrs: { "aria-hidden": "true" } });
    const el = h(
      "a",
      {
        class: styles.navIconLink,
        "aria-label": `${label} (opens in new tab)`,
        href: url,
        target: "_blank",
        rel: "noopener noreferrer",
      },
      iconHandle.el,
    );
    return { el, destroy: iconHandle.destroy };
  });
  const el = h("div", { class: styles.navIcons }, icons.map((i) => i.el));
  return {
    el,
    destroy() {
      icons.forEach((i) => i.destroy());
    },
  };
}

export function createNavbar() {
  let current = `${window.location.pathname}${window.location.hash}`;
  let menuOpen = false;
  let target = null;
  let headerHidden = false;
  let destroyed = false;

  const desktopIcons = createNavbarIcons();
  const themeToggle = createThemeToggle();

  const getCurrent = (url = "") => {
    const nonTrailing = current?.endsWith("/") ? current?.slice(0, -1) : current;
    if (url === nonTrailing) return "page";
    return undefined;
  };

  // Desktop links
  const desktopLinkEls = navLinks.map(({ label, pathname }) => {
    const el = h(
      "a",
      {
        href: pathname,
        class: styles.navLink,
        ...(getCurrent(pathname) ? { "aria-current": getCurrent(pathname) } : {}),
      },
      label,
    );
    const off = on(el, "click", handleNavItemClick);
    return { el, off, pathname };
  });

  const monogram = createMonogram({ highlight: true });
  const logoEl = h(
    "a",
    {
      href: window.location.pathname === "/" ? "/#intro" : "/",
      class: styles.logo,
      "aria-label": `S_ ${config.name}, ${config.role}`,
    },
    monogram.el,
  );
  const offLogoClick = on(logoEl, "click", handleMobileNavClick);

  const navToggle = createNavToggle({
    menuOpen: false,
    attrs: { id: "nav-toggle" },
    onClick: () => setMenuOpen(!menuOpen),
  });

  const mobileIcons = createNavbarIcons();

  const innerEl = h(
    "div",
    { class: styles.inner },
    logoEl,
    h(
      "nav",
      { class: styles.nav, "aria-label": "Primary" },
      h("div", { class: styles.navList }, desktopLinkEls.map((l) => l.el)),
      desktopIcons.el,
    ),
    themeToggle.el,
    navToggle.el,
  );

  const headerEl = h("header", { class: styles.navbar }, innerEl);

  // Mobile nav (Transition unmount, timeout = durationL)
  let mobileNavEl = null;
  let mobileLinkEls = [];
  const mobileTransition = createTransition({
    in: false,
    unmount: true,
    timeout: msToNum(durationL),
    parent: headerEl,
    render: ({ nodeRef }) => {
      mobileLinkEls = navLinks.map(({ label, pathname }, index) => {
        const el = h(
          "a",
          {
            href: pathname,
            class: styles.mobileNavLink,
            "data-visible": "false",
            ...(getCurrent(pathname) ? { "aria-current": getCurrent(pathname) } : {}),
          },
          label,
        );
        applyStyleProps(
          el,
          cssProps({
            transitionDelay: numToMs(Number(msToNum(durationS)) + index * 50),
          }),
        );
        on(el, "click", handleMobileNavClick);
        return el;
      });
      mobileNavEl = h(
        "nav",
        { id: "mobile-nav", "aria-label": "Mobile", class: styles.mobileNav, "data-visible": "false" },
        [...mobileLinkEls, mobileIcons.el],
      );
      nodeRef.current = mobileNavEl;
      return mobileNavEl;
    },
    update: ({ visible }) => {
      if (!mobileNavEl) return;
      mobileNavEl.dataset.visible = `${visible}`;
      mobileLinkEls.forEach((el) => {
        el.dataset.visible = `${visible}`;
      });
    },
  });

  function renderCurrent() {
    for (const { el, pathname } of desktopLinkEls) {
      const cur = getCurrent(pathname);
      if (cur) el.setAttribute("aria-current", cur);
      else el.removeAttribute("aria-current");
    }
    mobileLinkEls.forEach((el, i) => {
      const cur = getCurrent(navLinks[i].pathname);
      if (cur) el.setAttribute("aria-current", cur);
      else el.removeAttribute("aria-current");
    });
  }

  function setCurrent(next) {
    current = next;
    renderCurrent();
  }

  function renderHeaderHidden() {
    if (headerHidden) headerEl.dataset.hidden = "true";
    else headerEl.removeAttribute("data-hidden");
  }

  function setHeaderHidden(next) {
    if (headerHidden === next) return;
    headerHidden = next;
    renderHeaderHidden();
  }

  // --- Hide header on scroll down (effect re-subscribes when menuOpen changes)
  let offScrollFx = null;
  let offFocusInFx = null;
  function setupScrollEffect() {
    teardownScrollEffect();
    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY;
        const header = document.querySelector("header");
        const focusInside = header?.contains(document.activeElement);

        if (menuOpen || focusInside || y <= 8) {
          setHeaderHidden(false);
        } else if (y > lastY + 4 && y > 120) {
          setHeaderHidden(true);
        } else if (y < lastY - 4) {
          setHeaderHidden(false);
        }
        lastY = y;
      });
    };

    // Focus can land in the header without a scroll event (keyboard tab), and
    // the header is only translated off-screen, not removed from the tab order.
    const onFocusIn = (event) => {
      if (document.querySelector("header")?.contains(event.target)) {
        setHeaderHidden(false);
      }
    };

    offScrollFx = on(window, "scroll", onScroll, { passive: true });
    offFocusInFx = on(document, "focusin", onFocusIn);
  }
  function teardownScrollEffect() {
    offScrollFx?.();
    offFocusInFx?.();
    offScrollFx = null;
    offFocusInFx = null;
  }
  setupScrollEffect();

  // --- scrollToHash effect
  let cancelScroll = null;
  function runScrollTarget() {
    cancelScroll?.();
    cancelScroll = null;
    if (!target || window.location.pathname !== "/") return;
    cancelScroll = scrollToHash(target, () => {
      target = null;
    });
  }

  // --- Mobile menu effect
  let offMenuKeyDown = null;
  let menuFocusTimer = null;
  let menuBackground = [];
  function setupMenuEffect() {
    teardownMenuEffect();
    if (!menuOpen) return undefined;

    document.body.style.overflow = "hidden";

    // The menu covers the page, so make everything except the header inert:
    // screen readers then cannot browse content behind the overlay.
    const header = document.querySelector("header");
    const background = [...document.querySelectorAll("#root > *")].filter(
      (element) => element !== header && element.tagName !== "DIALOG",
    );
    background.forEach((element) => {
      element.inert = true;
    });
    menuBackground = background;

    // Links are visibility:hidden until the enter transition flips data-visible
    // (a commit or two later), so focus once they are focusable
    menuFocusTimer = setTimeout(() => {
      document.querySelector("#mobile-nav a")?.focus();
    }, 100);

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        document.getElementById("nav-toggle")?.focus();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = header
        ? [...header.querySelectorAll("a[href], button:not([disabled])")].filter(
            (element) => element.offsetParent !== null,
          )
        : [];
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    offMenuKeyDown = on(document, "keydown", handleKeyDown);
    return undefined;
  }
  function teardownMenuEffect() {
    clearTimeout(menuFocusTimer);
    document.body.style.overflow = "";
    menuBackground.forEach((element) => {
      element.inert = false;
    });
    menuBackground = [];
    offMenuKeyDown?.();
    offMenuKeyDown = null;
  }

  function setMenuOpen(next) {
    if (menuOpen === next) return;
    menuOpen = next;
    navToggle.setMenuOpen(next);
    setupScrollEffect();
    setupMenuEffect();
    mobileTransition.setIn(next);
  }

  // Close the mobile menu when the viewport grows past the mobile breakpoint,
  // otherwise body scroll stays locked with no visible way to close it.
  let prevIsMobile = windowSizeStore.get().width <= media.tablet;
  const offWindowSize = windowSizeStore.subscribe(({ width }) => {
    const isMobile = width <= media.tablet;
    if (prevIsMobile !== isMobile) {
      prevIsMobile = isMobile;
      if (!isMobile && menuOpen) {
        const focusInMenu = document.getElementById("mobile-nav")?.contains(document.activeElement);
        setMenuOpen(false);
        if (focusInMenu) navToggle.el.focus();
      }
    }
  });

  // Scroll-spy: highlight the nav link for the home section crossing mid-viewport.
  // Deferred to mount() because page sections attach to the document after
  // this factory runs (app.js calls mount() once assembled, like React effects).
  let scrollSpyObserver = null;
  function setupScrollSpy() {
    if (scrollSpyObserver || window.location.pathname !== "/") return;
    const hashById = {
      intro: "#intro",
      about: "#about",
      stack: "#stack",
      education: "#education",
      experience: "#experience",
      "home-contact": "#home-contact",
    };
    const sections = Object.keys(hashById)
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (sections.length) {
      scrollSpyObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setCurrent(`/${hashById[entry.target.id]}`);
            }
          }
        },
        { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
      );
      sections.forEach((section) => scrollSpyObserver.observe(section));
    }
  }

  function handleNavItemClick(event) {
    const hash = event.currentTarget.href.split("#")[1];
    target = null;

    if (hash && window.location.pathname === "/") {
      target = `#${hash}`;
      setCurrent(`${window.location.pathname}#${hash}`);
      event.preventDefault();
      runScrollTarget();
    }
  }

  function handleMobileNavClick(event) {
    handleNavItemClick(event);
    if (menuOpen) setMenuOpen(false);
  }

  renderCurrent();
  renderHeaderHidden();

  return {
    el: headerEl,
    mount() {
      setupScrollSpy();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      teardownScrollEffect();
      teardownMenuEffect();
      cancelScroll?.();
      offWindowSize();
      scrollSpyObserver?.disconnect();
      offLogoClick();
      desktopLinkEls.forEach((l) => l.off());
      mobileTransition.destroy();
      desktopIcons.destroy();
      mobileIcons.destroy();
      themeToggle.destroy();
      navToggle.destroy();
      monogram.destroy();
    },
  };
}
