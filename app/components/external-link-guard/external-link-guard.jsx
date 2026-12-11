import { Button } from "~/components/button";
import { useEffect, useRef, useState } from "react";
import styles from "./external-link-guard.module.css";

function getExternalUrl(anchor) {
  const href = anchor.getAttribute("href");
  if (!href || anchor.hasAttribute("download")) return null;

  const url = new URL(href, window.location.href);
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.origin === window.location.origin) return null;

  return url;
}

/**
 * Intercepts clicks on off-site links and confirms first, so leaving the
 * portfolio always asks Continue / Cancel. Modifier and middle clicks
 * (explicit new-tab intent) pass through untouched.
 */
export const ExternalLinkGuard = () => {
  const dialogRef = useRef(null);
  const returnFocusRef = useRef(null);
  const [pendingUrl, setPendingUrl] = useState(null);

  useEffect(() => {
    const handleClick = (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = event.target.closest?.("a[href]");
      if (!anchor) return;

      const url = getExternalUrl(anchor);
      if (!url) return;

      event.preventDefault();
      returnFocusRef.current = anchor;
      setPendingUrl(url);
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (pendingUrl && !dialog.open) {
      dialog.showModal();
    } else if (!pendingUrl && dialog.open) {
      dialog.close();
    }
  }, [pendingUrl]);

  const handleClose = () => {
    setPendingUrl(null);
    if (returnFocusRef.current?.isConnected) {
      returnFocusRef.current.focus();
    }
  };

  const handleContinue = () => {
    window.open(pendingUrl.href, "_blank", "noopener,noreferrer");
    dialogRef.current?.close();
  };

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) {
      dialogRef.current.close();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="external-link-title"
      aria-describedby="external-link-description"
      onClick={handleBackdropClick}
      onClose={handleClose}
    >
      <div className={styles.panel}>
        <h2 id="external-link-title" className={styles.title}>
          Leave this site?
        </h2>
        <p id="external-link-description" className={styles.description}>
          You are about to open{" "}
          <span className={styles.host} translate="no">
            {pendingUrl?.hostname}
          </span>{" "}
          in a new tab.
        </p>
        {pendingUrl && (
          <p className={styles.url} translate="no">
            {pendingUrl.href}
          </p>
        )}
        <div className={styles.actions}>
          <Button secondary onClick={() => dialogRef.current?.close()}>
            Cancel
          </Button>
          <Button onClick={handleContinue}>
            Continue to {pendingUrl?.hostname ?? "external site"}
          </Button>
        </div>
      </div>
    </dialog>
  );
};
