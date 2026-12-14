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

export function App({ children }) {
  // The inline script in each HTML file applies the saved theme before first
  // paint; this state picks it up so React renders the same value.
  const [theme, setTheme] = useState(() => {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    return savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark";
  });

  function toggleTheme(newTheme) {
    const nextTheme = newTheme ? newTheme : theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  }

  useEffect(() => {
    document.body.dataset.theme = theme;
    // Theme color doesn't support oklch so I'm hard coding these hexes for now
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#111" : "#F2F2F2");
    document
      .querySelector('meta[name="color-scheme"]')
      ?.setAttribute("content", theme === "light" ? "light dark" : "dark light");
  }, [theme]);

  useEffect(() => {
    console.info(
      `${config.ascii}\n`,
      `Taking a peek huh? Check out the source code: ${config.repo}\n\n`,
    );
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
