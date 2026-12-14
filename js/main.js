import { createApp } from "./app.js";

export function mountApp(createPage) {
  const page = createPage();
  const app = createApp(page);
  // MPA navigation unloads the document; dispose WebGL/listeners on exit.
  window.addEventListener("pagehide", () => app.destroy(), { once: true });
  return app;
}
