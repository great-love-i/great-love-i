import { VisuallyHidden } from "~/components/visually-hidden";
import { useReducedMotion } from "~/hooks";
import { memo, useEffect, useRef } from "react";
import { delay } from "~/utils/delay";
import { createSpring, springAtRest, stepSpring } from "~/utils/spring";
import { classes } from "~/utils/style";
import styles from "./decoder-text.module.css";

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

/**
 * @param {{ text: string, start?: boolean, delay?: number, className?: string } & import("react").HTMLAttributes<HTMLSpanElement>} props
 */
function DecoderTextComponent(props) {
  const { text, start = true, delay: startDelay = 0, className, ...rest } = props;
  const output = useRef([{ type: CharType.Glyph, value: "" }]);
  const container = useRef(/** @type {HTMLSpanElement | null} */ (null));
  const reduceMotion = useReducedMotion();
  // Spring simulation state is mutable by design; hold it in a ref and
  // only read it inside the effect below.
  const decoderSpringRef = useRef(createSpring({ stiffness: 8, damping: 5 }));

  useEffect(() => {
    const decoderSpring = decoderSpringRef.current;
    const containerInstance = container.current;
    const content = text.split("");

    const renderOutput = () => {
      const characterMap = output.current.map((item) => {
        const value = item.value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        return `<span class="${styles[item.type]}">${value}</span>`;
      });

      containerInstance.innerHTML = characterMap.join("");
    };

    let animationFrame;
    let cancelled = false;
    let lastTime;

    const step = (now) => {
      if (cancelled) return;
      const dt = Math.min((now - (lastTime ?? now)) / 1000, 1 / 30);
      lastTime = now;

      output.current = shuffle(content, output.current, stepSpring(decoderSpring, dt));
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

    if (start && !reduceMotion) {
      startSpring();
    }

    if (reduceMotion) {
      output.current = content.map((value, index) => ({
        type: CharType.Value,
        value: content[index],
      }));
      renderOutput();
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(animationFrame);
    };
  }, [reduceMotion, start, startDelay, text]);

  return (
    <span className={classes(styles.text, className)} {...rest}>
      <VisuallyHidden className={styles.label}>{text}</VisuallyHidden>
      <span aria-hidden="true" className={styles.content} ref={container} />
    </span>
  );
}

export const DecoderText = memo(DecoderTextComponent);
