import { classes } from "~/utils/style";
import styles from "./visually-hidden.module.css";

export function VisuallyHidden({
  className = undefined,
  showOnFocus = undefined,
  as: Component = "span",
  children,
  visible = undefined,
  ref = undefined,
  ...rest
}) {
  const Tag = /** @type {import("react").ElementType} */ (Component);
  return (
    <Tag
      className={classes(styles.hidden, className)}
      data-hidden={!visible && !showOnFocus}
      data-show-on-focus={showOnFocus}
      ref={ref}
      {...rest}
    >
      {children}
    </Tag>
  );
}
