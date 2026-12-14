import { h, on } from "../dom.js";

const styles = { progress: "prog-progress" };

export function createProgress() {
  let finished = false;
  let visible = false;
  let state = document.readyState === "complete" ? "idle" : "loading";
  let timeout;
  let offLoad = null;
  let controller = null;

  const el = h("div", {
    "aria-hidden": "true",
    class: styles.progress,
    "data-status": state,
    "data-visible": `${visible}`,
    "data-complete": "false",
  });

  const animationComplete = () => state === "idle" && finished;

  function render() {
    el.dataset.status = state;
    el.dataset.visible = `${visible}`;
    el.dataset.complete = `${animationComplete()}`;
  }

  function runStateEffect() {
    clearTimeout(timeout);

    if (state !== "idle") {
      timeout = setTimeout(() => {
        visible = true;
        render();
      }, 500);
    } else if (animationComplete()) {
      timeout = setTimeout(() => {
        visible = false;
        render();
      }, 300);
    }
  }

  function runIdleEffect() {
    controller?.abort();
    if (state !== "idle") return;
    controller = new AbortController();

    Promise.allSettled(el.getAnimations({ subtree: true }).map((animation) => animation.finished)).then(() => {
      if (controller.signal.aborted) return;
      finished = true;
      render();
      runStateEffect();
    });
  }

  function onLoad() {
    state = "idle";
    render();
    offLoad?.();
    offLoad = null;
    runStateEffect();
    runIdleEffect();
  }

  if (state !== "idle") {
    offLoad = on(window, "load", onLoad, { once: true });
  }
  runStateEffect();
  runIdleEffect();
  render();

  return {
    el,
    destroy() {
      offLoad?.();
      clearTimeout(timeout);
      controller?.abort();
    },
  };
}
