import { h } from "../dom.js";
import { reducedMotionStore } from "../store.js";
import { delay } from "../utils/delay.js";
import { createSpring, springAtRest, stepSpring } from "../utils/spring.js";
import { classes } from "../utils/style.js";
import { createVisuallyHidden } from "./visually-hidden.js";

const styles = {
  text: "dec-text",
  glyph: "dec-glyph",
  value: "dec-value",
  content: "dec-content",
};

// prettier-ignore
const glyphs = ['\u30a2', '\u30a4', '\u30a6', '\u30a8', '\u30aa', '\u30ab', '\u30ad', '\u30af', '\u30b1', '\u30b3', '\u30b5', '\u30b7', '\u30b9', '\u30bb', '\u30bd', '\u30bf', '\u30c1', '\u30c4', '\u30c6', '\u30c8', '\u30ca', '\u30cb', '\u30cc', '\u30cd', '\u30ce', '\u30cf', '\u30d2', '\u30d5', '\u30d8', '\u30db', '\u30de', '\u30df', '\u30e0', '\u30e1', '\u30e2', '\u30e4', '\u30e6', '\u30e8', '\u30e9', '\u30ea', '\u30eb', '\u30ec', '\u30ed', '\u30ef', '\u30f3'];

const CharType = {
  Glyph: "glyph",
  Value: "value",
};

function shuffle(content, output, position) {
  return content.map((value, index) => {
    if (index < position) {
      return { type: CharType.Value, value };
    }

    if (position % 1 < 0.5) {
      const rand = Math.floor(Math.random() * glyphs.length);
      return { type: CharType.Glyph, value: glyphs[rand] };
    }

    return { type: CharType.Glyph, value: output[index].value };
  });
}

export function createDecoderText({
  text,
  start = true,
  delay: startDelay = 0,
  className = undefined,
  attrs = undefined,
} = {}) {
  const decoderSpring = createSpring({ stiffness: 8, damping: 5 });
  let output = [{ type: CharType.Glyph, value: "" }];
  let currentStart = start;
  let cancelled = false;
  let animationFrame;

  const contentEl = h("span", { "aria-hidden": "true", class: styles.content });
  // Original styles.label is undefined (no .label in decoder-text.module.css).
  const label = createVisuallyHidden({ children: text });
  const el = h(
    "span",
    { class: classes(styles.text, className), ...attrs },
    label.el,
    contentEl,
  );

  function renderOutput() {
    const characterMap = output.map((item) => {
      const value = item.value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      return `<span class="${styles[item.type]}">${value}</span>`;
    });

    contentEl.innerHTML = characterMap.join("");
  }

  // Port of the React effect body; re-runs when start/reduced-motion changes.
  function run() {
    cancelled = false;
    cancelAnimationFrame(animationFrame);
    const reduceMotion = reducedMotionStore.get();
    const content = text.split("");

    let lastTime;

    const step = (now) => {
      if (cancelled) return;
      const dt = Math.min((now - (lastTime ?? now)) / 1000, 1 / 30);
      lastTime = now;

      output = shuffle(content, output, stepSpring(decoderSpring, dt));
      renderOutput();

      if (!springAtRest(decoderSpring)) {
        animationFrame = requestAnimationFrame(step);
      }
    };

    const startSpring = async () => {
      await delay(startDelay);
      if (cancelled) return;
      decoderSpring.target = content.length;
      animationFrame = requestAnimationFrame(step);
    };

    if (currentStart && !reduceMotion) {
      startSpring();
    }

    if (reduceMotion) {
      output = content.map((value, index) => ({
        type: CharType.Value,
        value: content[index],
      }));
      renderOutput();
    }
  }

  run();
  const offMotion = reducedMotionStore.subscribe(run);

  return {
    el,
    destroy() {
      cancelled = true;
      cancelAnimationFrame(animationFrame);
      offMotion();
      label.destroy();
    },
    setStart(next) {
      if (currentStart === next) return;
      currentStart = next;
      cancelled = true;
      cancelAnimationFrame(animationFrame);
      run();
    },
  };
}
