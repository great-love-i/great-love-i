import { Text } from "~/components/text";
import { VisuallyHidden } from "~/components/visually-hidden";
import { useReducedMotion } from "~/hooks/useReducedMotion";
import { classes, cssProps } from "~/utils/style";
import { forwardRef } from "react";
import styles from "./loader.module.css";

export const Loader = forwardRef(
  ({ className, style, width = 32, height = 4, text = "Loading…", center, ...rest }, ref) => {
    const reduceMotion = useReducedMotion();

    if (reduceMotion) {
      return (
        <Text className={classes(styles.text, className)} weight="medium" role="status" {...rest}>
          {text}
        </Text>
      );
    }

    return (
      <>
        <div
          ref={ref}
          aria-hidden="true"
          focusable="false"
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
  },
);
