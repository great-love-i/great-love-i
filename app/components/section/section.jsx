import { classes } from "~/utils/style";
import styles from "./section.module.css";

export function Section({ as: Component = "div", children, className, ref, ...rest }) {
  return (
    <Component className={classes(styles.section, className)} ref={ref} {...rest}>
      {children}
    </Component>
  );
}
