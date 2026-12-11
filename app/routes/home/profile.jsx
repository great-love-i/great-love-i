import { Button } from "~/components/button";
import { DecoderText } from "~/components/decoder-text";
import { Divider } from "~/components/divider";
import { Heading } from "~/components/heading";
import { Link } from "~/components/link";
import { Section } from "~/components/section";
import { Text } from "~/components/text";
import { Transition } from "~/components/transition";
import { Fragment, useState } from "react";
import styles from "./profile.module.css";

const ProfileText = ({ visible, titleId }) => (
  <Fragment>
    <Heading className={styles.title} data-visible={visible} level={3} as="h2" id={titleId}>
      <DecoderText text="Hi there" start={visible} delay={500} />
    </Heading>
    <Text className={styles.description} data-visible={visible} size="l" as="p">
      I'm Sumit, a Bachelor of Computer Science Cyber Security &amp; Network Technology (Hons)
      student at{" "}
      <Link href="https://licnepal.edu.np">
        <span translate="no">Lincoln International College</span>
      </Link>{" "}
      in
      Kathmandu. My coursework covers secure architectures, low-level systems, and network
      protocols: how they work, how they fail, and how to make them harder to break. My code and
      experiments are on{" "}
      <Link href="https://github.com/great-love-i">
        <span translate="no">GitHub</span>
      </Link>
      .
    </Text>
    <Text className={styles.description} data-visible={visible} size="l" as="p">
      Alongside coursework, I am learning step by step — programming in Python and C++, Linux and
      networking labs at home, and how systems work underneath. If you are working on something
      open-source and want to collaborate, get in touch.
    </Text>
  </Fragment>
);

export const Profile = ({ id, visible, sectionRef }) => {
  const [focused, setFocused] = useState(false);
  const titleId = `${id}-title`;

  return (
    <Section
      className={styles.profile}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      as="section"
      id={id}
      ref={sectionRef}
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <Transition in={visible || focused} timeout={0}>
        {({ visible, nodeRef }) => (
          <div className={styles.content} ref={nodeRef}>
            <div className={styles.column}>
              <div className={styles.tag} aria-hidden="true">
                <Divider
                  notchWidth="4rem"
                  notchHeight="0.5rem"
                  collapsed={!visible}
                  collapseDelay={1000}
                />
                <div className={styles.tagText} data-visible={visible}>
                  About me
                </div>
              </div>
              <ProfileText visible={visible} titleId={titleId} />
              <Button
                secondary
                className={styles.button}
                data-visible={visible}
                href="/contact"
                icon="send"
              >
                Send me a message
              </Button>
            </div>
          </div>
        )}
      </Transition>
    </Section>
  );
};
