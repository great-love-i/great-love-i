import { h, on } from "../dom.js";
import { externalUrl } from "../utils/url.js";
import { createButton } from "./button.js";

const styles = {
  dialog: "elg-dialog",
  panel: "elg-panel",
  title: "elg-title",
  description: "elg-description",
  host: "elg-host",
  url: "elg-url",
  actions: "elg-actions",
};

function getExternalUrl(anchor) {
  const href = anchor.getAttribute("href");
  if (!href || anchor.hasAttribute("download")) return null;

  return externalUrl(href, window.location.href);
}

/**
 * Intercepts clicks on off-site links and confirms first, so leaving the
 * portfolio always asks Continue / Cancel. Modifier and middle clicks
 * (explicit new-tab intent) pass through untouched.
 */
export function createExternalLinkGuard() {
  let pendingUrl = null;
  let returnFocus = null;
  const blockedNote = document.createTextNode(" The new tab was blocked. Copy the address below instead.");

  const hostEl = h("span", { class: styles.host, translate: "no" });
  const urlEl = h("p", { class: styles.url, id: "external-link-url", translate: "no" });

  let dialogEl;
  const cancelButton = createButton({
    secondary: true,
    children: "Cancel",
    onClick: () => dialogEl.close(),
  });
  const continueButton = createButton({
    children: "",
    onClick: () => {
      const opened = window.open(pendingUrl.href, "_blank", "noopener,noreferrer");
      if (opened) {
        dialogEl.close();
      } else if (!blockedNote.isConnected) {
        document.getElementById("external-link-description")?.append(blockedNote);
      }
    },
  });

  dialogEl = h(
    "dialog",
    {
      class: styles.dialog,
      "aria-labelledby": "external-link-title",
      "aria-describedby": "external-link-description external-link-url",
    },
    h(
      "div",
      { class: styles.panel },
      h("h2", { id: "external-link-title", class: styles.title }, "Leave this site?"),
      h(
        "p",
        { id: "external-link-description", class: styles.description },
        "You are about to open ",
        hostEl,
        " in a new tab.",
      ),
      h("div", { class: styles.actions }, cancelButton.el, continueButton.el),
    ),
  );

  function renderPending() {
    hostEl.textContent = pendingUrl?.hostname ?? "";
    continueButton.textEl.textContent = `Continue to ${pendingUrl?.hostname ?? "external site"}`;
    if (pendingUrl) {
      urlEl.textContent = pendingUrl.href;
      if (!urlEl.isConnected) {
        dialogEl.querySelector(`.${styles.panel}`).insertBefore(urlEl, dialogEl.querySelector(`.${styles.actions}`));
      }
    } else {
      urlEl.remove();
    }
  }

  function setPendingUrl(url) {
    pendingUrl = url;
    blockedNote.remove();
    renderPending();
    if (pendingUrl && !dialogEl.open) {
      dialogEl.showModal();
    } else if (!pendingUrl && dialogEl.open) {
      dialogEl.close();
    }
  }

  function handleClick(event) {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const anchor = event.target.closest?.("a[href]");
    if (!anchor) return;

    const url = getExternalUrl(anchor);
    if (!url) return;

    event.preventDefault();
    returnFocus = anchor;
    setPendingUrl(url);
  }

  function handleClose() {
    pendingUrl = null;
    renderPending();
    if (returnFocus?.isConnected) {
      returnFocus.focus();
    }
  }

  function handleBackdropClick(event) {
    if (event.target === dialogEl) {
      dialogEl.close();
    }
  }

  const offDocClick = on(document, "click", handleClick, true);
  const offDialogClick = on(dialogEl, "click", handleBackdropClick);
  const offClose = on(dialogEl, "close", handleClose);

  renderPending();

  return {
    el: dialogEl,
    destroy() {
      offDocClick();
      offDialogClick();
      offClose();
      cancelButton.destroy();
      continueButton.destroy();
    },
  };
}
