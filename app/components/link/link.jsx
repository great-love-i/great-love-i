import { forwardRef } from "react";
import { VisuallyHidden } from "~/components/visually-hidden";
import { classes } from "~/utils/style";
import styles from "./link.module.css";

export const Link = forwardRef(
  ({ rel, target, children, secondary, className, href, ...rest }, ref) => {
    const isExternal = href?.includes("://");
    const relValue = rel || (isExternal ? "noreferrer noopener" : undefined);
    const targetValue = target || (isExternal ? "_blank" : undefined);

    return (
      <a
        className={classes(styles.link, className)}
        data-secondary={secondary}
        rel={relValue}
        href={href}
        target={targetValue}
        ref={ref}
        {...rest}
      >
        {children}
        {targetValue === "_blank" && <VisuallyHidden> (opens in new tab)</VisuallyHidden>}
      </a>
    );
  },
);
