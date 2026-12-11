<div align="center">

# Sumit Sharma

**Cybersecurity & Networking Student · Lincoln International College, Kathmandu**

</div>

---

## Overview

Portfolio of a cybersecurity and networking student at Lincoln International College, Kathmandu. Built with [Remix](https://remix.run/), [Three.js](https://threejs.org/), and [Motion](https://motion.dev/). The hero pairs a WebGL displacement sphere with a 3D MacBook that opens on load and closes as you scroll away. Sections cover profile, tech stack, education, experience, and contact. Dark and light themes included.

## Run locally

Bun `>=1.4.5` required (see `packageManager` in `package.json`). Node.js is not required.

```bash
bun install
bun run dev
```

Dev server runs on [http://localhost:7777](http://localhost:7777).

Lint and formatting use [Oxc](https://oxc.rs) (`oxlint` + `oxfmt`, configs in `.oxlintrc.json` / `.oxfmtrc.json`):

```bash
bun run lint
bun run format
bun run format:check
```

## Deploy (static hosting)

Remix runs in SSR mode (`app/entry.server.jsx`). The build server-renders `/` and `/contact` to static HTML (`scripts/prerender.mjs`), so static hosts serve real content with no JS gate. Publish the static output to any static host, for example GitHub Pages, Cloudflare Pages, Netlify, or a plain web server:

```bash
bun run build
# publish the contents of build/client/ to your host's web root
```

Or run it as a dynamic SSR server (Bun, no extra runtime deps). `server.mjs` serves the prerendered files and hashed assets (immutable cache) first, then SSR-renders anything else. Honors `PORT` (default 3000):

```bash
bun run build
bun start
```

Hovering an internal link prerenders that page in supporting browsers (Speculation Rules in `app/root.jsx`, plus Remix `prefetch="intent"` everywhere else). Fonts are self-hosted variable files in `public/fonts/` (see `public/fonts.css`); the Three.js hero chunks load only at idle.

Theme preference is stored in the visitor's browser (`localStorage`). The contact form composes the message in the visitor's mail app via a `mailto:` link. There is no mail backend.

## Structure

```
app/
  components/   UI components (button, decoder-text, input, transition, ...)
  hooks/        React hooks
  layouts/      navbar, error
  routes/
    home/       hero (displacement sphere), project summaries, profile
    contact/    contact form (mailto, frontend-only)
  utils/        style, three.js helpers, meta
public/         favicons, manifest, robots, sitemap, humans.txt
scripts/        dev banner
```

## Contact

| Channel   | Link                                                                |
| --------- | ------------------------------------------------------------------- |
| Email     | [sumitsharma9753108@gmail.com](mailto:sumitsharma9753108@gmail.com) |
| GitHub    | [@great-love-i](https://github.com/great-love-i)                    |
| LinkedIn  | [sumit-sharma](https://www.linkedin.com/in/sumit-sharma)            |
| Instagram | [@sumit_sharma_o0](https://www.instagram.com/sumit_sharma_o0)       |

---

<div align="center">
<sub>Designed & built by Sumit Sharma</sub>
</div>
