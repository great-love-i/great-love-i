import { Icon } from "~/components/icon";
import { Monogram } from "~/components/monogram";
import { tokens } from "~/components/theme-provider/theme";
import { Transition } from "~/components/transition";
import { useScrollToHash, useWindowSize } from "~/hooks";
import { useEffect, useState } from "react";
import { cssProps, media, msToNum, numToMs } from "~/utils/style";
import { NavToggle } from "./nav-toggle";
import { ThemeToggle } from "./theme-toggle";
import { navLinks, socialLinks } from "./nav-data";
import config from "~/config.json";
import styles from "./navbar.module.css";

export const Navbar = () => {
  const [current, setCurrent] = useState(
    () => `${window.location.pathname}${window.location.hash}`,
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [target, setTarget] = useState(/** @type {string | null} */ (null));
  const [headerHidden, setHeaderHidden] = useState(false);
  const location = window.location;
  const windowSize = useWindowSize();
  const isMobile = windowSize.width <= media.tablet;
  const [prevIsMobile, setPrevIsMobile] = useState(isMobile);
  const scrollToHash = useScrollToHash();

  // Close the mobile menu when the viewport grows past the mobile breakpoint,
  // otherwise body scroll stays locked with no visible way to close it.
  // Adjust state during render (React's documented pattern for deriving
  // state from a changed value) instead of syncing in an effect.
  if (prevIsMobile !== isMobile) {
    setPrevIsMobile(isMobile);
    if (!isMobile) setMenuOpen(false);
  }

  // Hide the header while scrolling down, reveal it on scroll up (or at the
  // top). Never hide it while the mobile menu is open or focus is inside it,
  // so keyboard users never lose the focused element off-screen.
  useEffect(() => {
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

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onFocusIn);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [menuOpen]);

  // Handle smooth scroll nav items
  useEffect(() => {
    if (!target || location.pathname !== "/") return undefined;
    return scrollToHash(target, () => setTarget(null));
  }, [location.pathname, scrollToHash, target]);

  // Trap focus inside the mobile menu while open; Escape closes and refocuses the toggle
  useEffect(() => {
    if (!menuOpen) return undefined;

    document.body.style.overflow = "hidden";

    // The menu covers the page, so make everything except the header inert:
    // screen readers then cannot browse content behind the overlay.
    const header = /** @type {HTMLElement | null} */ (document.querySelector("header"));
    const background = [
      .../** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll("#root > *")),
    ].filter((element) => element !== header && element.tagName !== "DIALOG");
    background.forEach((element) => {
      element.inert = true;
    });

    // Links are visibility:hidden until the enter transition flips data-visible
    // (a commit or two later), so focus once they are focusable
    const focusTimer = setTimeout(() => {
      /** @type {HTMLElement | null} */ (document.querySelector("#mobile-nav a"))?.focus();
    }, 100);

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        document.getElementById("nav-toggle")?.focus();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = header
        ? [
            .../** @type {NodeListOf<HTMLElement>} */ (
              header.querySelectorAll("a[href], button:not([disabled])")
            ),
          ].filter((element) => element.offsetParent !== null)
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

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = "";
      background.forEach((element) => {
        element.inert = false;
      });
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  // Scroll-spy: highlight the nav link for the home section crossing mid-viewport
  useEffect(() => {
    if (location.pathname !== "/") return undefined;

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
    if (!sections.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setCurrent(`/${hashById[entry.target.id]}`);
          }
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [location.pathname]);

  // Check if a nav item should be active
  const getCurrent = (url = "") => {
    const nonTrailing = current?.endsWith("/") ? current?.slice(0, -1) : current;

    if (url === nonTrailing) {
      return /** @type {"page"} */ ("page");
    }

    return undefined;
  };

  // Store the current hash to scroll to
  const handleNavItemClick = (event) => {
    const hash = event.currentTarget.href.split("#")[1];
    setTarget(null);

    if (hash && location.pathname === "/") {
      setTarget(`#${hash}`);
      setCurrent(`${location.pathname}#${hash}`);
      event.preventDefault();
    }
  };

  const handleMobileNavClick = (event) => {
    handleNavItemClick(event);
    if (menuOpen) setMenuOpen(false);
  };

  return (
    <header className={styles.navbar} data-hidden={headerHidden || undefined}>
      <div className={styles.inner}>
        <a
          href={location.pathname === "/" ? "/#intro" : "/"}
          className={styles.logo}
          aria-label={`${config.name}, ${config.role}`}
          onClick={handleMobileNavClick}
        >
          <Monogram highlight />
        </a>
        <nav className={styles.nav} aria-label="Primary">
          <div className={styles.navList}>
            {navLinks.map(({ label, pathname }) => (
              <a
                href={pathname}
                key={label}
                className={styles.navLink}
                aria-current={getCurrent(pathname)}
                onClick={handleNavItemClick}
              >
                {label}
              </a>
            ))}
          </div>
          <NavbarIcons />
        </nav>
        <ThemeToggle />
        <NavToggle
          id="nav-toggle"
          aria-controls={menuOpen ? "mobile-nav" : undefined}
          onClick={() => setMenuOpen(!menuOpen)}
          menuOpen={menuOpen}
        />
      </div>
      <Transition unmount in={menuOpen} timeout={msToNum(tokens.base.durationL)}>
        {({ visible, nodeRef }) => (
          <nav
            id="mobile-nav"
            aria-label="Mobile"
            className={styles.mobileNav}
            data-visible={visible}
            ref={nodeRef}
          >
            {navLinks.map(({ label, pathname }, index) => (
              <a
                href={pathname}
                key={label}
                className={styles.mobileNavLink}
                data-visible={visible}
                aria-current={getCurrent(pathname)}
                onClick={handleMobileNavClick}
                style={cssProps({
                  transitionDelay: numToMs(Number(msToNum(tokens.base.durationS)) + index * 50),
                })}
              >
                {label}
              </a>
            ))}
            <NavbarIcons />
          </nav>
        )}
      </Transition>
    </header>
  );
};

const NavbarIcons = () => (
  <div className={styles.navIcons}>
    {socialLinks.map(({ label, url, icon }) => (
      <a
        key={label}
        className={styles.navIconLink}
        aria-label={`${label} (opens in new tab)`}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon className={styles.navIcon} icon={icon} aria-hidden="true" />
      </a>
    ))}
  </div>
);
