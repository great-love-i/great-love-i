import { classes } from "~/utils/style";
import styles from "./text.module.css";

export const Text = ({
  children,
  size = "m",
  as: Component = "span",
  align = "auto",
  weight = "auto",
  secondary = undefined,
  className = undefined,
  ref = undefined,
  ...rest
}) => {
  const Tag = /** @type {import("react").ElementType} */ (Component);
  return (
    <Tag
      className={classes(styles.text, className)}
      data-align={align}
      data-size={size}
      data-weight={weight}
      data-secondary={secondary}
      ref={ref}
      {...rest}
    >
      {children}
    </Tag>
  );
};
