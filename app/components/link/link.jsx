import { VisuallyHidden } from "~/components/visually-hidden";
import { classes } from "~/utils/style";
import { externalUrl } from "~/utils/url";
import styles from "./link.module.css";

export function Link({
  rel = undefined,
  target = undefined,
  children,
  secondary = undefined,
  className = undefined,
  href,
  ref = undefined,
  ...rest
}) {
  const isExternal = href ? externalUrl(href, window.location.href) !== null : false;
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
}
