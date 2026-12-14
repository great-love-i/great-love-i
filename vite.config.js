import { vitePlugin as remix } from "@remix-run/dev";
import jsconfig from "./jsconfig.json" with { type: "json" };
import { defineConfig } from "vite";

// Resolve "~/*" style aliases from jsconfig.json natively in Vite,
// instead of the unmaintained vite-jsconfig-paths plugin.
const { baseUrl = ".", paths = {} } = jsconfig.compilerOptions ?? {};

// URL.pathname is always slash-separated; strip the leading slash on Windows
// drive paths (e.g. /C:/project -> C:/project).
const toPath = (url) => decodeURIComponent(url.pathname).replace(/^\/(?=[A-Za-z]:)/, "");

const alias = Object.entries(paths).map(([pattern, targets]) => ({
  find: pattern.replace(/\*$/, "").replace(/\/$/, ""),
  replacement: toPath(
    new URL(`./${baseUrl}/${targets[0].replace(/\*$/, "").replace(/^\.\//, "")}`, import.meta.url),
  ),
}));

export default defineConfig({
  assetsInclude: ["**/*.glsl"],
  resolve: {
    alias,
  },
  build: {
    assetsInlineLimit: 1024,
  },
  server: {
    port: 7777,
  },
  plugins: [
    remix({
      // SSR mode (default): real HTML from app/entry.server.jsx. The build
      // prerenders / and /contact to static files (scripts/prerender.mjs),
      // and server.mjs can also serve the same build dynamically.
      routes(defineRoutes) {
        return defineRoutes((route) => {
          route("/", "routes/home/route.js", { index: true });
        });
      },
    }),
  ],
});
