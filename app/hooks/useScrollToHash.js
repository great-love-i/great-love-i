import { useReducedMotion } from "./useReducedMotion";
import { useCallback, useRef } from "react";

export function useScrollToHash() {
  const scrollTimeout = useRef();
  const reduceMotion = useReducedMotion();
  const pathname = window.location.pathname;

  const scrollToHash = useCallback(
    (hash, onDone) => {
      const id = hash.split("#")[1];
      const targetElement = document.getElementById(id);

      targetElement.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });

      const handleScroll = () => {
        clearTimeout(scrollTimeout.current);

        scrollTimeout.current = setTimeout(() => {
          window.removeEventListener("scroll", handleScroll);

          if (window.location.pathname === pathname) {
            targetElement.focus({ preventScroll: true });
            onDone?.();
            history.replaceState(null, "", `${pathname}#${id}`);
          }
        }, 50);
      };

      window.addEventListener("scroll", handleScroll);

      return () => {
        window.removeEventListener("scroll", handleScroll);
        clearTimeout(scrollTimeout.current);
      };
    },
    [reduceMotion, pathname],
  );

  return scrollToHash;
}
