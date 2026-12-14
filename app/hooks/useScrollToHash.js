import { useReducedMotion } from "./useReducedMotion";
import { useCallback, useRef } from "react";

export function useScrollToHash() {
  const scrollTimeout = useRef(
    /** @type {ReturnType<typeof setTimeout> | undefined} */ (undefined),
  );
  const activeHandler = useRef(/** @type {(() => void) | null} */ (null));
  const reduceMotion = useReducedMotion();
  const pathname = window.location.pathname;

  const removeActive = useCallback(() => {
    if (activeHandler.current) {
      window.removeEventListener("scroll", activeHandler.current);
      activeHandler.current = null;
    }
    clearTimeout(scrollTimeout.current);
  }, []);

  const scrollToHash = useCallback(
    (hash, onDone = undefined) => {
      // One active listener only. Rapid nav clicks must not leak the old one.
      removeActive();

      const id = hash.split("#")[1];
      const targetElement = document.getElementById(id);
      if (!targetElement) return () => {};

      // scrollIntoView fires no scroll event when the target is already in
      // view, so complete immediately instead of waiting forever.
      const rect = targetElement.getBoundingClientRect();
      if (rect.top >= 0 && rect.bottom <= window.innerHeight) {
        targetElement.focus({ preventScroll: true });
        onDone?.();
        history.replaceState(null, "", `${pathname}#${id}`);
        return () => {};
      }

      targetElement.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });

      const handleScroll = () => {
        clearTimeout(scrollTimeout.current);

        scrollTimeout.current = setTimeout(() => {
          if (activeHandler.current === handleScroll) activeHandler.current = null;
          window.removeEventListener("scroll", handleScroll);

          if (window.location.pathname === pathname) {
            targetElement.focus({ preventScroll: true });
            onDone?.();
            history.replaceState(null, "", `${pathname}#${id}`);
          }
        }, 50);
      };

      activeHandler.current = handleScroll;
      window.addEventListener("scroll", handleScroll);

      return () => {
        if (activeHandler.current === handleScroll) activeHandler.current = null;
        window.removeEventListener("scroll", handleScroll);
        clearTimeout(scrollTimeout.current);
      };
    },
    [reduceMotion, pathname, removeActive],
  );

  return scrollToHash;
}
