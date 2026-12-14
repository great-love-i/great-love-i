import { createApp } from "./app.js";

export function mountApp(createPage) {
  const page = createPage();
  const app = createApp(page);
  // MPA navigation unloads the document; dispose WebGL/listeners on exit.
  // Skip teardown when the page enters the back/forward cache
  // (event.persisted): the same live document is restored on back-nav, so
  // destroying it would leave a dead page (no listeners, disposed WebGL).
  window.addEventListener(
    "pagehide",
    (event) => {
      if (!event.persisted) app.destroy();
    },
    { passive: true },
  );
  return app;
}
