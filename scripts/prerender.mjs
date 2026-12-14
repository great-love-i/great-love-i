import { createRequestHandler } from "@remix-run/server-runtime";

// Build-time SSR: render every static route through the server build and
// write real HTML into build/client, so static hosts (GitHub Pages, CDN)
// serve content immediately with no JS gate. server.mjs serves the same
// files and only SSR-renders what is not prerendered.
const routes = ["/", "/contact"];

const build = await import("../build/server/index.js");
const handler = createRequestHandler(build, "production");

for (const route of routes) {
  const response = await handler(new Request(`http://localhost${route}`));
  if (!response.ok) {
    throw new Error(`Prerender failed for ${route}: ${response.status}`);
  }
  const html = await response.text();
  const out = route === "/" ? "build/client/index.html" : `build/client${route}/index.html`;
  await Bun.write(out, html);
  console.info(`Prerendered ${route} -> ${out} (${html.length} bytes)`);
}
