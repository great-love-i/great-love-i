import { useEffect, useRef, useState } from "react";
import styles from "./progress.module.css";

export function Progress() {
  const [finished, setFinished] = useState(false);
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState(() =>
    document.readyState === "complete" ? "idle" : "loading",
  );
  const animationComplete = state === "idle" && finished;
  const progressRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  const timeout = useRef(/** @type {ReturnType<typeof setTimeout> | undefined} */ (undefined));

  // No client router any more: the bar tracks the initial document load.
  useEffect(() => {
    if (state === "idle") return undefined;
    const onLoad = () => setState("idle");
    window.addEventListener("load", onLoad, { once: true });
    return () => window.removeEventListener("load", onLoad);
  }, [state]);

  useEffect(() => {
    clearTimeout(timeout.current);

    if (state !== "idle") {
      timeout.current = setTimeout(() => {
        setVisible(true);
      }, 500);
    } else if (animationComplete) {
      timeout.current = setTimeout(() => {
        setVisible(false);
      }, 300);
    }
  }, [state, animationComplete]);

  useEffect(() => {
    if (!progressRef.current) return;

    const controller = new AbortController();

    if (state !== "idle") {
      return undefined;
    }

    Promise.all(
      progressRef.current.getAnimations({ subtree: true }).map((animation) => animation.finished),
    ).then(() => {
      if (controller.signal.aborted) return;
      setFinished(true);
    });

    return () => {
      controller.abort();
    };
  }, [state]);

  return (
    <div
      aria-hidden="true"
      className={styles.progress}
      data-status={state}
      data-visible={visible}
      data-complete={animationComplete}
      ref={progressRef}
    />
  );
}
