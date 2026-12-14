// Static hosts without SPA rewrites (e.g. GitHub Pages) serve 404.html for
// unknown paths. Making it a copy of the SPA shell lets the client router
// boot at the requested URL (e.g. /contact) instead of a hard 404.
await Bun.write("build/client/404.html", Bun.file("build/client/index.html"));
console.info("Created build/client/404.html (SPA fallback)");
