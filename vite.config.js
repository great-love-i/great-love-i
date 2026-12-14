import react from "@vitejs/plugin-react";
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
    outDir: "build/client",
    assetsInlineLimit: 1024,
    rolldownOptions: {
      input: {
        home: "index.html",
        contact: "contact/index.html",
        notFound: "404.html",
      },
    },
  },
  server: {
    port: 7777,
  },
  plugins: [react()],
});
