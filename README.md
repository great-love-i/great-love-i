<div align="center">

# Sumit Sharma

**Cybersecurity & Networking Student · Lincoln International College, Kathmandu**

</div>

---

## Overview

Portfolio of a cybersecurity and networking student at Lincoln International College, Kathmandu. Built with [Vite](https://vite.dev/), [React](https://react.dev/), and [Three.js](https://threejs.org/), running on [Bun](https://bun.sh/). The hero pairs a WebGL displacement sphere with a 3D MacBook that opens on load and closes as you scroll away. Sections cover profile, tech stack, education, experience, and contact. Dark and light themes included.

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
bun run test
bun run typecheck
```

`bun run typecheck` runs Bun's native type checker (`bun check`) over the JavaScript sources (`checkJs` in `tsconfig.json`, gradual mode: JSX/prop and shape errors are enforced, implicit-any parameters are not yet). The same `tsconfig.json` also carries the `~/*` path alias that `vite.config.js` reads.

GitHub Actions (`.github/workflows/ci.yml`) runs lint, format check, tests, typecheck, and build on every push and pull request, with the Bun version taken from `packageManager` in `package.json`.

## Deploy (static hosting)

The build is a static multi-page app: `index.html` (home), `contact/index.html` (contact), and `404.html`. Publish the output to any static host, for example GitHub Pages, Cloudflare Pages, Netlify, or a plain web server:

```bash
bun run build
# publish the contents of build/client/ to your host's web root
```

Or serve it with Docker (builds with Bun, serves `build/client` via `server.mjs` on port 3000):

```bash
docker build -t great-love-i .
docker run --rm -p 3000:3000 great-love-i
```

Or serve it with Bun (no extra runtime deps). `server.mjs` serves the built HTML and hashed assets with immutable cache headers. Honors `PORT` (default 3000):

```bash
bun run build
bun start
```

Hovering an internal link prerenders that page in supporting browsers (Speculation Rules in `app/root.jsx`). Fonts are self-hosted variable files in `public/fonts/` (see `public/fonts.css`); the Three.js hero chunks load only at idle.

The theme follows the visitor's system color scheme by default. The header toggle stores an override in `localStorage`, but only while it differs from the system preference — toggling back to the system scheme removes the stored value. The contact form composes the message in the visitor's mail app via a `mailto:` link. There is no mail backend.

## Structure

```
app/
  components/   UI components (button, decoder-text, input, transition, ...)
  hooks/        React hooks
  layouts/      navbar, error
  routes/
    home/       hero (displacement sphere), project summaries, profile
    contact/    contact form (mailto, frontend-only)
  utils/        style, three.js helpers
contact/        contact page HTML entry
public/         favicons, manifest, robots, sitemap, humans.txt
scripts/        dev banner
index.html      home page HTML entry
404.html        not-found page HTML entry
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
