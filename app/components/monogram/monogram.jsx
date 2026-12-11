import { forwardRef } from "react";
import { classes } from "~/utils/style";
import styles from "./monogram.module.css";

export const Monogram = forwardRef(({ highlight, className, ...props }, ref) => {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={classes(styles.monogram, className)}
      width="48"
      height="29"
      viewBox="0 0 48 29"
      ref={ref}
      {...props}
    >
      <text x="0" y="24" fontSize="26" fontWeight="700" fontFamily="Inter, sans-serif">
        S_
      </text>
      {highlight && (
        <text
          x="0"
          y="24"
          fontSize="26"
          fontWeight="700"
          fontFamily="Inter, sans-serif"
          className={styles.highlight}
        >
          S_
        </text>
      )}
    </svg>
  );
});
