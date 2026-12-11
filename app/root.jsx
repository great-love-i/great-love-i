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

// Runs synchronously at the top of <body> before first paint: restores the
// saved theme onto <body> so SSR markup (dark default) never flashes for
// light-theme visitors, and hydration sees the same attribute React renders.
const themeInitScript = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark")document.body.dataset.theme=t;}catch(e){}`;

// Prerender same-origin pages on hover (Speculation Rules, "moderate"
// eagerness = ~200ms hover in Chrome). Progressive enhancement: browsers
// without support ignore it, and Remix Link prefetch="intent" covers
// JS/data prefetching on hover everywhere else.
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

export default function App() {
  // Server renders the dark default; on the client the saved theme seeds
  // state (matching what themeInitScript already applied to <body>).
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
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: speculationRules }} />
        <Meta />
        <Links />
        <link rel="canonical" href={canonicalUrl} />
      </head>
      <body data-theme={theme} suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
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
      <body data-theme="dark" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <Error error={error} />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
