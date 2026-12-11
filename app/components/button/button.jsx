import { Icon } from "~/components/icon";
import { Loader } from "~/components/loader";
import { Transition } from "~/components/transition";
import { VisuallyHidden } from "~/components/visually-hidden";
import { Link } from "@remix-run/react";
import { forwardRef } from "react";
import { classes } from "~/utils/style";
import styles from "./button.module.css";

function isExternalLink(href) {
  return href?.includes("://");
}

export const Button = forwardRef(({ href, ...rest }, ref) => {
  if (isExternalLink(href) || !href) {
    return <ButtonContent href={href} ref={ref} {...rest} />;
  }

  return <ButtonContent as={Link} prefetch="intent" to={href} ref={ref} {...rest} />;
});

const ButtonContent = forwardRef(
  (
    {
      className,
      as,
      secondary,
      loading,
      loadingText = "Loading…",
      icon,
      iconEnd,
      iconHoverShift,
      iconOnly,
      children,
      rel,
      target,
      href,
      disabled,
      enterKeyHint,
      ...rest
    },
    ref,
  ) => {
    const isExternal = isExternalLink(href);
    const defaultComponent = href ? "a" : "button";
    const Component = as || defaultComponent;
    const effectiveTarget = target || (isExternal ? "_blank" : undefined);

    return (
      <Component
        className={classes(styles.button, className)}
        data-loading={loading}
        data-icon-only={iconOnly}
        data-secondary={secondary}
        data-icon={icon}
        href={href}
        rel={rel || (isExternal ? "noopener noreferrer" : undefined)}
        target={effectiveTarget}
        disabled={disabled}
        aria-busy={loading || undefined}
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
        {!!iconEnd && (
          <Icon
            className={styles.icon}
            data-end={!iconOnly}
            data-shift={iconHoverShift}
            icon={iconEnd}
            aria-hidden="true"
          />
        )}
        <Transition unmount in={loading}>
          {({ visible, nodeRef }) => (
            <Loader
              ref={nodeRef}
              className={styles.loader}
              width={32}
              text={loadingText}
              data-visible={visible}
            />
          )}
        </Transition>
      </Component>
    );
  },
);
