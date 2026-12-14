import { DecoderText } from "~/components/decoder-text";
import { Divider } from "~/components/divider";
import { Heading } from "~/components/heading";
import { Section } from "~/components/section";
import { Text } from "~/components/text";
import { Transition } from "~/components/transition";
import { Fragment, useState } from "react";
import styles from "./section-shell.module.css";

/**
 * Shared shell for the home sections below the hero: reveal-on-scroll
 * (or on focus), numbered index with divider, decoder heading, and an
 * optional description paragraph. Children receive the transition
 * visibility flag.
 */
export const RevealSection = ({
  id,
  visible,
  sectionRef,
  className = undefined,
  contentClassName = undefined,
  children,
}) => {
  const [focused, setFocused] = useState(false);
  const titleId = `${id}-title`;

  return (
    <Section
      className={className}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      as="section"
      id={id}
      ref={sectionRef}
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <Transition in={visible || focused} timeout={0}>
        {({ visible: transitionVisible, nodeRef }) => (
          <div className={`${styles.content} ${contentClassName || ""}`} ref={nodeRef}>
            {children({ visible: transitionVisible, titleId })}
          </div>
        )}
      </Transition>
    </Section>
  );
};

export const SectionHeader = ({
  visible,
  titleId,
  index = undefined,
  title,
  description = undefined,
  descriptionClassName = undefined,
  titleClassName = undefined,
}) => (
  <Fragment>
    {index && (
      <div aria-hidden="true" className={styles.index}>
        <Divider notchWidth="4rem" notchHeight="0.5rem" collapsed={!visible} collapseDelay={1000} />
        <span className={styles.indexNumber} data-visible={visible}>
          {index}
        </span>
      </div>
    )}
    <Heading
      className={`${styles.title} ${titleClassName || ""}`}
      data-visible={visible}
      level={3}
      as="h2"
      id={titleId}
    >
      <DecoderText text={title} start={visible} delay={500} />
    </Heading>
    {description && (
      <Text
        className={`${styles.description} ${descriptionClassName || ""}`}
        data-visible={visible}
        size="l"
        as="p"
      >
        {description}
      </Text>
    )}
  </Fragment>
);
