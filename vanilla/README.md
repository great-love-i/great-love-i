# Vanilla port

Plain HTML, CSS and JavaScript (ES modules) port of the React + Three.js app
in the repository root. No build step, no framework.

## Run

Serve this directory with any static file server, for example:

```bash
python3 -m http.server 7778
```

Pages: `/` (home), `/contact/` (contact), `/404.html` (not found).
Three.js 0.187.0 loads from the jsDelivr CDN through the import map in each
HTML entry; everything else is local.

## Layout

- `index.html`, `contact/index.html`, `404.html` — page entries (same URLs,
  same pre-paint theme script, same metadata as the originals)
- `css/` — design tokens, reset/base, then one stylesheet per original
  CSS module with prefixed class names
- `js/main.js`, `js/app.js`, `js/store.js`, `js/router.js` — boot, app
  shell, observable stores, hash-scroll helper
- `js/components/`, `js/layouts/`, `js/routes/` — DOM factories returning
  `{ el, destroy }`
- `js/three/` — displacement sphere (custom Phong shaders) and procedural
  MacBook, plus scene disposal helpers
- `assets/` — fonts, icons sprite, terminal texture, favicons, manifest
- `robots.txt`, `sitemap.xml`, `favicon.ico`, `.well-known/security.txt` at
  the root are copies of the `assets/` originals: crawlers and browsers
  fetch those paths from the web root, not from `/assets/`
