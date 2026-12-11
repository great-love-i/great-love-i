import { copyFileSync } from "node:fs";

// Static hosts without SPA rewrites (e.g. GitHub Pages) serve 404.html for
// unknown paths. Making it a copy of the SPA shell lets the client router
// boot at the requested URL (e.g. /contact) instead of a hard 404.
copyFileSync("build/client/index.html", "build/client/404.html");
console.info("Created build/client/404.html (SPA fallback)");
