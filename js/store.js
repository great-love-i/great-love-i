// Small observable store replacing useState / useSyncExternalStore / Context.
export function createStore(initial) {
  let value = initial;
  const subscribers = new Set();
  return {
    get: () => value,
    set(next) {
      if (Object.is(value, next)) return;
      value = next;
      for (const fn of [...subscribers]) fn(value);
    },
    subscribe(fn) {
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
  };
}

const THEME_STORAGE_KEY = "theme";

export function storedTheme() {
  // Storage can throw (blocked or sandboxed). Fall back to system theme.
  try {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    return savedTheme === "light" || savedTheme === "dark" ? savedTheme : null;
  } catch {
    return null;
  }
}

export function systemTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export const themeStore = createStore(storedTheme() ?? systemTheme());

export function toggleTheme(newTheme) {
  const target = newTheme ?? (themeStore.get() === "dark" ? "light" : "dark");
  // Back to the system preference means "no override": drop the stored
  // value instead of pinning the scheme the OS already wants.
  // Persist before set(): subscribers run sync and read storedTheme().
  try {
    if (target === systemTheme()) {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      window.localStorage.setItem(THEME_STORAGE_KEY, target);
    }
  } catch {
    // Storage unavailable. Keep in-memory theme only.
  }
  themeStore.set(target);
}

// useReducedMotion equivalent
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
export const reducedMotionStore = createStore(reducedMotionQuery.matches);
reducedMotionQuery.addEventListener("change", (event) => {
  reducedMotionStore.set(event.matches);
});

// User motion pause (hero toggle): independent of the OS preference, so
// periodic animation can be stopped without changing system settings.
export const motionEnabledStore = createStore(true);

// useWindowSize equivalent (rAF-throttled resize bursts into one update per frame)
export const windowSizeStore = createStore({
  width: typeof window === "undefined" ? 1280 : window.innerWidth,
  height: typeof window === "undefined" ? 800 : window.innerHeight,
});
{
  let frame;
  window.addEventListener(
    "resize",
    () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        windowSizeStore.set({ width: window.innerWidth, height: window.innerHeight });
      });
    },
    { passive: true },
  );
}

// useInViewport equivalent: cb(isIntersecting) on change. Returns disconnect.
export function observeInViewport(element, onChange, options = undefined) {
  if (!element) return () => {};
  const observer = new IntersectionObserver(([entry]) => {
    onChange(entry.isIntersecting);
  }, options);
  observer.observe(element);
  return () => observer.disconnect();
}

// useFormInput equivalent: per-field value/error/dirty with change notification.
export function createFormInput(initialValue = "") {
  const subscribers = new Set();
  const state = { value: initialValue, error: undefined, isDirty: false };
  const notify = () => {
    for (const fn of [...subscribers]) fn(state);
  };

  return {
    get value() {
      return state.value;
    },
    get error() {
      return state.error;
    },
    get isDirty() {
      return state.isDirty;
    },
    subscribe(fn) {
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
    onChange(event) {
      state.value = event.target.value;
      state.isDirty = true;

      // Resolve errors as soon as input becomes valid
      if (state.error && event.target.checkValidity()) {
        state.error = null;
      }
      notify();
    },
    onInvalid(event) {
      // Prevent native errors appearing
      event.preventDefault();
      state.error = event.target.validationMessage;
      notify();
    },
    onBlur(event) {
      // Only validate when the user has made a change
      if (state.isDirty) {
        event.target.checkValidity();
      }
    },
  };
}
