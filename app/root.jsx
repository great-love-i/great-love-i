import { useEffect, useState } from "react";
import { BackToTop } from "~/components/back-to-top";
import { ExternalLinkGuard } from "~/components/external-link-guard";
import { Progress } from "~/components/progress";
import { ThemeProvider, themeStyles } from "~/components/theme-provider";
import { VisuallyHidden } from "~/components/visually-hidden";
import { Navbar } from "~/layouts/navbar";
import config from "~/config.json";
import styles from "./root.module.css";

const THEME_STORAGE_KEY = "theme";

// Prerender same-origin pages on hover (Speculation Rules, "moderate"
// eagerness = ~200ms hover in Chrome). Progressive enhancement: browsers
// without support ignore it.
const speculationRules = JSON.stringify({
  prerender: [
    {
      source: "document",
      where: {
        and: [
          { href_matches: `${config.url}/*` },
          { not: { href_matches: `${config.url}/assets/*` } },
        ],
      },
      eagerness: "moderate",
    },
  ],
});

function storedTheme() {
  // Storage can throw (blocked or sandboxed). Fall back to system theme.
  try {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    return savedTheme === "light" || savedTheme === "dark" ? savedTheme : null;
  } catch {
    return null;
  }
}

function systemTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function App({ children }) {
  // The inline script in each HTML file applies the stored theme (or the
  // system preference) before first paint; this state picks up the same
  // resolved value so React renders what is already on screen.
  const [theme, setTheme] = useState(() => storedTheme() ?? systemTheme());

  function toggleTheme(newTheme) {
    const target = newTheme ?? (theme === "dark" ? "light" : "dark");
    setTheme(target);
    // Back to the system preference means "no override": drop the stored
    // value instead of pinning the scheme the OS already wants.
    try {
      if (target === systemTheme()) {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, target);
      }
    } catch {
      // Storage unavailable. Keep in-memory theme only.
    }
  }

  useEffect(() => {
    document.body.dataset.theme = theme;
    // Theme color doesn't support oklch so I'm hard coding these hexes for now
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#111" : "#F2F2F2");
    document
      .querySelector('meta[name="color-scheme"]')
      ?.setAttribute("content", storedTheme() ?? "light dark");
  }, [theme]);

  // Stay in sync across tabs, and follow OS scheme changes while no
  // override is stored.
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const onStorage = (event) => {
      if (event.key === THEME_STORAGE_KEY) setTheme(storedTheme() ?? systemTheme());
    };
    const onSystemChange = () => {
      if (!storedTheme()) setTheme(systemTheme());
    };

    window.addEventListener("storage", onStorage);
    mediaQuery.addEventListener("change", onSystemChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      mediaQuery.removeEventListener("change", onSystemChange);
    };
  }, []);

  // React never executes <script> rendered by a component, so inject the
  // speculation rules into the head as a real script element.
  useEffect(() => {
    const script = document.createElement("script");
    script.type = "speculationrules";
    script.textContent = speculationRules;
    document.head.appendChild(script);
    return () => script.remove();
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: themeStyles }} />
      <ThemeProvider theme={theme} toggleTheme={toggleTheme}>
        <Progress />
        <VisuallyHidden showOnFocus as="a" className={styles.skip} href="#main-content">
          Skip to main content
        </VisuallyHidden>
        <Navbar />
        <main id="main-content" className={styles.container} tabIndex={-1}>
          {children}
        </main>
        <BackToTop />
        <ExternalLinkGuard />
      </ThemeProvider>
    </>
  );
}
