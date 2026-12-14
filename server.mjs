// Production static server (Bun). Serves the Vite build output with cache
// headers per file type. Run after `bun run build`: `bun start`
import { gzipSync } from "node:zlib";

const clientDir = `${import.meta.dir}/build/client`;
const COMPRESSIBLE = /\.(html|css|js|mjs|json|svg|txt|xml)$/;
const gzipCache = new Map();

async function gzipBody(pathname, file) {
  if (!gzipCache.has(pathname)) {
    gzipCache.set(pathname, gzipSync(new Uint8Array(await file.arrayBuffer())));
  }
  return gzipCache.get(pathname);
}

const CACHE = [
  [/^\/assets\//, "public, max-age=31536000, immutable"],
  [/\.(woff2|png|jpg|jpeg|webp|svg|ico|txt|xml)$/, "public, max-age=2592000"],
  [/\.html$/, "no-cache"],
];

function cacheControl(pathname) {
  for (const [pattern, value] of CACHE) {
    if (pattern.test(pathname)) return value;
  }
  return "public, max-age=3600";
}

async function staticFile(pathname) {
  const path = pathname === "/" ? "index.html" : pathname.slice(1);
  const candidates = [path, `${path}.html`, `${path}/index.html`];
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

    if (request.method === "GET") {
      const file = await staticFile(pathname);
      if (file) {
        const headers = {
          "Cache-Control": cacheControl(file.name.endsWith(".html") ? "x.html" : pathname),
          Vary: "Accept-Encoding",
          "Content-Type": file.type,
        };
        const acceptsGzip = request.headers.get("accept-encoding")?.includes("gzip");
        if (acceptsGzip && COMPRESSIBLE.test(file.name) && file.size > 1024) {
          return new Response(await gzipBody(`${pathname}:${file.size}`, file), {
            headers: { ...headers, "Content-Encoding": "gzip" },
          });
        }
        return new Response(file, { headers });
      }
    }

    const notFound = Bun.file(`${clientDir}/404.html`);
    if (await notFound.exists()) {
      return new Response(notFound, { status: 404, headers: { "Cache-Control": "no-cache" } });
    }

    return new Response("Not found", { status: 404 });
  },
});

console.info(`Listening on http://localhost:${port}`);
