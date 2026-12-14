import { createRequestHandler } from "@remix-run/server-runtime";

// Production SSR server (Bun). Serves build/client statically first —
// /, /contact are prerendered HTML from the build — and falls back to the
// Remix request handler for dynamic responses (.data, 404 splat).
// Run after `bun run build`: `bun start`
const clientDir = `${import.meta.dir}/build/client`;
const build = await import("./build/server/index.js");
const handler = createRequestHandler(build, "production");

const CACHE = [
  [/^\/assets\//, "public, max-age=31536000, immutable"],
  [/\.(woff2|png|svg|ico|txt|xml)$/, "public, max-age=2592000"],
  [/\.html$/, "no-cache"],
];

function cacheControl(pathname) {
  for (const [pattern, value] of CACHE) {
    if (pattern.test(pathname)) return value;
  }
  return "public, max-age=3600";
}

async function staticFile(pathname) {
  const candidates =
    pathname === "/"
      ? ["index.html"]
      : [pathname.slice(1), `${pathname.slice(1)}.html`, `${pathname.slice(1)}/index.html`];
  for (const candidate of candidates) {
    const file = Bun.file(`${clientDir}/${candidate}`);
    if (await file.exists()) {
      return file;
    }
  }
  return undefined;
}

const port = Number(Bun.env.PORT) || 3000;

Bun.serve({
  port,
  async fetch(request) {
    const { pathname } = new URL(request.url);

    if (request.method === "GET" && !pathname.endsWith(".data")) {
      const file = await staticFile(pathname);
      if (file) {
        return new Response(file, {
          headers: {
            "Cache-Control": cacheControl(file.name.endsWith(".html") ? "x.html" : pathname),
          },
        });
      }
    }

    return handler(request);
  },
});

console.info(`Listening on http://localhost:${port}`);
