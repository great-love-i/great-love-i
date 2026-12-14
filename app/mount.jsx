import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./root";

export function mountApp(Page) {
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <App>
        <Page />
      </App>
    </StrictMode>,
  );
}
