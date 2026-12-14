import { applyStyleProps } from "./utils/style.js";

// Create a DOM element. attrs values: undefined/null/false are skipped,
// true sets an empty attribute, everything else is stringified.
// attrs.style is a style object (see applyStyleProps).
// Children: strings/numbers become text nodes, {el} component handles are
// unwrapped to their element, nested arrays are flattened.
const SVG_TAGS = new Set([
  "svg", "defs", "mask", "circle", "path", "use", "text", "g", "rect", "line", "polyline",
  "polygon", "ellipse", "symbol", "clipPath",
]);

export function h(tag, attrs = undefined, ...children) {
  const element = SVG_TAGS.has(tag)
    ? document.createElementNS("http://www.w3.org/2000/svg", tag)
    : document.createElement(tag);
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (key === "style") {
        applyStyleProps(element, value);
      } else if (key === "class") {
        if (value) element.setAttribute("class", value);
      } else if (value === undefined || value === null || value === false) {
        continue;
      } else if (value === true) {
        element.setAttribute(key, "");
      } else {
        element.setAttribute(key, `${value}`);
      }
    }
  }
  appendChildren(element, ...children);
  return element;
}

export function appendChildren(parent, ...children) {
  for (const child of children.flat(Infinity)) {
    if (child === undefined || child === null || child === false) continue;
    if (typeof child === "string" || typeof child === "number") {
      parent.append(String(child));
    } else if (child instanceof Node) {
      parent.append(child);
    } else if (child && child.el instanceof Node) {
      parent.append(child.el);
    }
  }
}

// Listen and return the remover (for teardown lists).
export function on(target, type, fn, options = undefined) {
  target.addEventListener(type, fn, options);
  return () => target.removeEventListener(type, fn, options);
}

// Collect teardowns; call destroy() once to run all (idempotent).
export function createDestroy() {
  const teardowns = [];
  let destroyed = false;
  return {
    add(fn) {
      teardowns.push(fn);
      return fn;
    },
    get destroyed() {
      return destroyed;
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      for (const fn of teardowns.splice(0)) fn();
    },
  };
}
