import "./reset.css";
import "./global.css";
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useNavigation,
  useRouteError,
} from "@remix-run/react";
import { ThemeProvider, themeStyles } from "~/components/theme-provider";
import { useEffect, useState } from "react";
import { Error } from "~/layouts/error";
import { VisuallyHidden } from "~/components/visually-hidden";
import { Navbar } from "~/layouts/navbar";
import { Progress } from "~/components/progress";
import { BackToTop } from "~/components/back-to-top";
import { ExternalLinkGuard } from "~/components/external-link-guard";
import config from "~/config.json";
import styles from "./root.module.css";

export const links = () => [
  // Self-hosted variable fonts (public/fonts.css): no third-party requests,
  // no render-blocking Google stylesheet. Preload the two latin faces.
  { rel: "stylesheet", href: "/fonts.css" },
  {
    rel: "preload",
    href: "/fonts/inter.woff2",
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  },
  {
    rel: "preload",
    href: "/fonts/space-grotesk.woff2",
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  },
  { rel: "manifest", href: "/manifest.json" },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "shortcut_icon", href: "/shortcut.png", type: "image/png", sizes: "64x64" },
  { rel: "apple-touch-icon", href: "/icon-256.png", sizes: "256x256" },
  { rel: "author", href: "/humans.txt", type: "text/plain" },
];

const THEME_STORAGE_KEY = "theme";

export default function App() {
  // SPA mode renders client-side only, so the saved theme can seed the first
  // paint directly instead of flashing dark first.
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "dark";
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    return savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark";
  });
  const { state } = useNavigation();
  const { pathname } = useLocation();
  const canonicalUrl = `${config.url}${pathname}`;

  function toggleTheme(newTheme) {
    const nextTheme = newTheme ? newTheme : theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  }

  useEffect(() => {
    console.info(
      `${config.ascii}\n`,
      `Taking a peek huh? Check out the source code: ${config.repo}\n\n`,
    );
  }, []);

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Theme color doesn't support oklch so I'm hard coding these hexes for now */}
        <meta name="theme-color" content={theme === "dark" ? "#111" : "#F2F2F2"} />
        <meta name="color-scheme" content={theme === "light" ? "light dark" : "dark light"} />
        <style dangerouslySetInnerHTML={{ __html: themeStyles }} />
        <Meta />
        <Links />
        <link rel="canonical" href={canonicalUrl} />
      </head>
      <body data-theme={theme}>
        <ThemeProvider theme={theme} toggleTheme={toggleTheme}>
          <Progress />
          <VisuallyHidden showOnFocus as="a" className={styles.skip} href="#main-content">
            Skip to main content
          </VisuallyHidden>
          <Navbar />
          <main
            id="main-content"
            className={styles.container}
            tabIndex={-1}
            data-loading={state === "loading"}
          >
            <Outlet />
          </main>
          <BackToTop />
          <ExternalLinkGuard />
        </ThemeProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export function HydrateFallback() {
  // Static dark shell: reading localStorage here would mismatch the
  // prerendered HTML for saved-light-theme visitors
  return (
    <>
      <main
        role="status"
        aria-label="Loading"
        style={{
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          background: "#111",
          color: "#fff",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          padding: "2rem",
          margin: 0,
        }}
      >
        <div>
          <p style={{ letterSpacing: "0.3em", textTransform: "uppercase", opacity: 0.7 }}>
            Sumit Sharma
          </p>
          <h1>Cybersecurity + Networking</h1>
          <p>{"Loading\u2026"}</p>
        </div>
      </main>
      <Scripts />
    </>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#111" />
        <meta name="color-scheme" content="dark light" />
        <style dangerouslySetInnerHTML={{ __html: themeStyles }} />
        <Meta />
        <Links />
      </head>
      <body data-theme="dark">
        <Error error={error} />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
