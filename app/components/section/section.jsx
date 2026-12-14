import { classes } from "~/utils/style";
import styles from "./section.module.css";

export function Section({
  as: Component = "div",
  children,
  className = undefined,
  ref = undefined,
  ...rest
}) {
  const Tag = /** @type {import("react").ElementType} */ (Component);
  return (
    <Tag className={classes(styles.section, className)} ref={ref} {...rest}>
      {children}
    </Tag>
  );
}
