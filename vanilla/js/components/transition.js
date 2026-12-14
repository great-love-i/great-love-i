// Enter/exit status machine ({ visible, status, nodeRef }) with optional
// deferred unmount after the exit timeout. Ports app/components/transition.
//
// Usage:
//   const t = createTransition({
//     in: show, unmount, initial, timeout, onEnter, onEntered, onExit, onExited,
//     parent,                       // element content mounts into
//     render: ({ visible, status, nodeRef }) => element,   // called once
//     update: ({ visible, status, nodeRef }, el) => {},    // called on changes
//   });
//   t.el; t.setIn(bool); t.destroy();
//
// Content mounts in the same commit that `show` turns true (focus-trap
// effects rely on this): setIn(true) renders+appends synchronously first,
// then runs the entering logic.
import { reducedMotionStore } from "../store.js";
export function createTransition({
  in: show = false,
  unmount = undefined,
  initial = true,
  timeout = 0,
  onEnter = undefined,
  onEntered = undefined,
  onExit = undefined,
  onExited = undefined,
  parent = undefined,
  render = undefined,
  update = undefined,
}) {
  let status = initial ? "exited" : "entered";
  let hasEntered = !initial;
  let wasPresent = show;
  let prevShow = show;
  let currentShow = show;
  let timer;
  let el = null;
  let destroyed = false;

  const nodeRef = { current: null };

  const timeoutObject = typeof timeout === "object" && timeout !== null ? timeout : null;
  const enterTimeout = timeoutObject ? timeout.enter : timeout;
  const exitTimeout = timeoutObject ? timeout.exit : timeout;

  const isVisible = () => hasEntered && currentShow;

  function notify() {
    if (destroyed || !el) return;
    update?.({ visible: isVisible(), status, nodeRef }, el);
  }

  function mountContent() {
    if (el || !render) return;
    el = render({ visible: isVisible(), status, nodeRef });
    nodeRef.current = el ?? null;
    if (el && parent) parent.append(el);
  }

  function unmountContent() {
    el?.remove();
    el = null;
    nodeRef.current = null;
  }

  function handleExited() {
    onExited?.();
    if (unmount) {
      wasPresent = false;
      unmountContent();
    }
  }

  // Port of TransitionContent's effect body.
  function runEffect() {
    clearTimeout(timer);

    if (currentShow) {
      if (status === "entered") return;

      if (!hasEntered) hasEntered = true;
      status = "entering";
      onEnter?.();

      // Force reflow so the entering styles apply before the timeout flips status
      void nodeRef.current?.offsetHeight;

      notify();
      timer = setTimeout(() => {
        if (destroyed) return;
        status = "entered";
        onEntered?.();
        notify();
      }, reducedMotionStore.get() ? 0 : enterTimeout);
      return;
    }

    if (status === "exited") return;

    status = "exiting";
    onExit?.();

    // Force reflow so the exiting styles apply before the timeout flips status
    void nodeRef.current?.offsetHeight;

    notify();
    timer = setTimeout(() => {
      if (destroyed) return;
      status = "exited";
      notify();
      handleExited();
    }, reducedMotionStore.get() ? 0 : exitTimeout);
  }

  function setIn(next) {
    if (destroyed) return;
    if (prevShow !== next) {
      prevShow = next;
      if (next) wasPresent = true;
    }
    const changed = currentShow !== next;
    currentShow = next;

    if (!next && !wasPresent && unmount) {
      unmountContent();
      return;
    }

    if (next) mountContent();
    if (changed || !el) runEffect();
    else if (el) notify();
  }

  // Initial mount: content present unless unmount && !show (returns null).
  if (show || !unmount) mountContent();
  // The effect runs on mount in React regardless of `show`.
  runEffect();
  if (el && status !== "exited") notify();

  return {
    get el() {
      return el;
    },
    get status() {
      return status;
    },
    get visible() {
      return isVisible();
    },
    nodeRef,
    setIn,
    destroy() {
      destroyed = true;
      clearTimeout(timer);
    },
  };
}
