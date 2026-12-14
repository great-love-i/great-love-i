import { classes } from "~/utils/style";
import styles from "./icon.module.css";
import sprites from "./icons.svg";

export function Icon({ icon, className = undefined, size = undefined, ref = undefined, ...rest }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      ref={ref}
      className={classes(styles.icon, className)}
      width={size || 24}
      height={size || 24}
      {...rest}
    >
      <use href={`${sprites}#${icon}`} />
    </svg>
  );
}
