import { Icon } from "~/components/icon";
import { VisuallyHidden } from "~/components/visually-hidden";
import { classes } from "~/utils/style";
import { externalUrl } from "~/utils/url";
import styles from "./button.module.css";

export function Button({ href = undefined, ref = undefined, ...rest }) {
  return <ButtonContent href={href} ref={ref} {...rest} />;
}

function ButtonContent({
  className = undefined,
  as = undefined,
  secondary = undefined,
  icon = undefined,
  iconHoverShift = undefined,
  iconOnly = undefined,
  children = undefined,
  rel = undefined,
  target = undefined,
  href = undefined,
  disabled = undefined,
  enterKeyHint = undefined,
  ref = undefined,
  ...rest
}) {
  const isExternal = href ? externalUrl(href, window.location.href) !== null : false;
  const defaultComponent = href ? "a" : "button";
  const Component = as || defaultComponent;
  const effectiveTarget = target || (isExternal ? "_blank" : undefined);

  return (
    <Component
      className={classes(styles.button, className)}
      data-icon-only={iconOnly}
      data-secondary={secondary}
      data-icon={icon}
      href={href}
      rel={rel || (isExternal ? "noopener noreferrer" : undefined)}
      target={effectiveTarget}
      disabled={disabled}
      aria-disabled={disabled && href ? true : undefined}
      tabIndex={disabled && href ? -1 : undefined}
      enterKeyHint={enterKeyHint}
      ref={ref}
      {...rest}
    >
      {!!icon && (
        <Icon
          className={styles.icon}
          data-start={!iconOnly}
          data-shift={iconHoverShift}
          icon={icon}
          aria-hidden="true"
        />
      )}
      {!!children && <span className={styles.text}>{children}</span>}
      {effectiveTarget === "_blank" && !iconOnly && (
        <VisuallyHidden> (opens in new tab)</VisuallyHidden>
      )}
    </Component>
  );
}
