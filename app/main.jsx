import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./root";
import { Contact } from "./routes/contact/contact";
import { Home } from "./routes/home/home";
import { NotFound } from "./routes/not-found";
import "./fonts.css";
import "./reset.css";
import "./global.css";

const pages = { home: Home, contact: Contact, notFound: NotFound };
const page = document.getElementById("root").dataset.page;
const Page = pages[page] ?? NotFound;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App>
      <Page />
    </App>
  </StrictMode>,
);
