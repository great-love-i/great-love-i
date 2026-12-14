import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Enter/exit status machine ({ visible, status, nodeRef }) with optional
 * deferred unmount after the exit timeout. Replaces the former
 * AnimatePresence/usePresence wrapper.
 *
 * Lint exceptions (scoped in .oxlintrc.json): the setState calls in
 * TransitionContent's effect ARE the enter/exit machine (driven by the
 * `in` prop plus timers), and the ref object is passed — never read —
 * to render-prop children, who attach it during commit.
 */
export const Transition = ({
  children,
  in: show,
  unmount = undefined,
  initial = true,
  onExited = undefined,
  ...props
}) => {
  // Keep content mounted during its exit; drop it (unmount) once exited.
  // Presence flips synchronously during render so content mounts in the
  // same commit that `show` turns true (focus-trap effects rely on this).
  const [wasPresent, setWasPresent] = useState(show);
  const [prevShow, setPrevShow] = useState(show);

  if (prevShow !== show) {
    setPrevShow(show);
    if (show) setWasPresent(true);
  }

  const handleExited = useCallback(() => {
    onExited?.();
    if (unmount) setWasPresent(false);
  }, [onExited, unmount]);

  if (!show && !wasPresent && unmount) return null;

  return (
    <TransitionContent in={show} initial={initial} onExited={handleExited} {...props}>
      {children}
    </TransitionContent>
  );
};

const TransitionContent = ({
  children,
  timeout = 0,
  onEnter = undefined,
  onEntered = undefined,
  onExit = undefined,
  onExited = undefined,
  initial,
  nodeRef: defaultNodeRef = undefined,
  in: show,
}) => {
  const [status, setStatus] = useState(initial ? "exited" : "entered");
  const [hasEntered, setHasEntered] = useState(!initial);
  const internalNodeRef = useRef(null);
  const nodeRef = defaultNodeRef || internalNodeRef;
  const visible = hasEntered && show;
  const timeoutObject =
    typeof timeout === "object" ? /** @type {{ enter: number, exit: number }} */ (timeout) : null;
  const enterTimeout = timeoutObject ? timeoutObject.enter : /** @type {number} */ (timeout);
  const exitTimeout = timeoutObject ? timeoutObject.exit : /** @type {number} */ (timeout);

  useEffect(() => {
    if (show) {
      if (status === "entered") return undefined;

      if (!hasEntered) setHasEntered(true);
      setStatus("entering");
      onEnter?.();

      // Force reflow so the entering styles apply before the timeout flips status
      void nodeRef.current?.offsetHeight;

      const enterTimer = setTimeout(() => {
        setStatus("entered");
        onEntered?.();
      }, enterTimeout);
      return () => clearTimeout(enterTimer);
    }

    if (status === "exited") return undefined;

    setStatus("exiting");
    onExit?.();

    // Force reflow so the exiting styles apply before the timeout flips status
    void nodeRef.current?.offsetHeight;

    const exitTimer = setTimeout(() => {
      setStatus("exited");
      onExited?.();
    }, exitTimeout);
    return () => clearTimeout(exitTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, status, hasEntered, enterTimeout, exitTimeout, onEnter, onEntered, onExit, onExited]);

  return children({ visible, status, nodeRef });
};
