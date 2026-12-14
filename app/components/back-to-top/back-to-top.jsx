import { Button } from "~/components/button";
import { useReducedMotion } from "~/hooks";
import { useEffect, useState } from "react";
import styles from "./back-to-top.module.css";

const SHOW_AFTER = 600;

export const BackToTop = () => {
  const [visible, setVisible] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > SHOW_AFTER);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleClick = () => {
    // Contact and 404 have no #intro; move focus before the button hides itself.
    const focusTarget = document.getElementById("intro") || document.getElementById("main-content");
    focusTarget?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <Button
      iconOnly
      className={styles.button}
      data-visible={visible}
      aria-label="Back to top"
      aria-hidden={!visible || undefined}
      tabIndex={visible ? undefined : -1}
      onClick={handleClick}
      icon="arrow-up"
    />
  );
};
