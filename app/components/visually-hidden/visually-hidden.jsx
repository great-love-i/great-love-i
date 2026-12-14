import { classes } from "~/utils/style";
import styles from "./visually-hidden.module.css";

export function VisuallyHidden({
  className,
  showOnFocus,
  as: Component = "span",
  children,
  visible,
  ref,
  ...rest
}) {
  return (
    <Component
      className={classes(styles.hidden, className)}
      data-hidden={!visible && !showOnFocus}
      data-show-on-focus={showOnFocus}
      ref={ref}
      {...rest}
    >
      {children}
    </Component>
  );
}
