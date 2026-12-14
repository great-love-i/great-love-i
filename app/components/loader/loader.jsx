import { Text } from "~/components/text";
import { VisuallyHidden } from "~/components/visually-hidden";
import { useReducedMotion } from "~/hooks";
import { classes, cssProps } from "~/utils/style";
import styles from "./loader.module.css";

export function Loader({
  className = undefined,
  style = undefined,
  width = 32,
  height = 4,
  text = "Loading…",
  center = undefined,
  ref = undefined,
  ...rest
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return (
      <Text
        ref={ref}
        className={classes(styles.text, className)}
        weight="medium"
        role="status"
        {...rest}
      >
        {text}
      </Text>
    );
  }

  return (
    <>
      <div
        ref={ref}
        aria-hidden="true"
        className={classes(styles.loader, className)}
        data-center={center}
        style={cssProps({ width, height }, style)}
        {...rest}
      >
        <div className={styles.span} />
      </div>
      <VisuallyHidden>
        <span role="status">{text}</span>
      </VisuallyHidden>
    </>
  );
}
