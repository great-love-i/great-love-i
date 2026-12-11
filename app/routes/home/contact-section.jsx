import { Button } from "~/components/button";
import { DecoderText } from "~/components/decoder-text";
import { Divider } from "~/components/divider";
import { Heading } from "~/components/heading";
import { Section } from "~/components/section";
import { Text } from "~/components/text";
import { Transition } from "~/components/transition";
import { Fragment, useState } from "react";
import config from "~/config.json";
import styles from "./contact-section.module.css";

const CONTACT_EMAIL = "sumitsharma9753108@gmail.com";

const socials = [
  { label: "GitHub", href: `https://github.com/${config.github}`, icon: "github" },
  { label: "LinkedIn", href: `https://www.linkedin.com/in/${config.linkedin}`, icon: "linkedin" },
  { label: "Instagram", href: `https://www.instagram.com/${config.instagram}`, icon: "instagram" },
];

const ContactText = ({ visible, titleId }) => (
  <Fragment>
    <div aria-hidden="true" className={styles.index}>
      <Divider notchWidth="4rem" notchHeight="0.5rem" collapsed={!visible} collapseDelay={1000} />
      <span className={styles.indexNumber} data-visible={visible}>
        04
      </span>
    </div>
    <Heading className={styles.title} data-visible={visible} level={3} as="h2" id={titleId}>
      <DecoderText text="Contact" start={visible} delay={500} />
    </Heading>
    <Text className={styles.description} data-visible={visible} size="l" as="p">
      I am open to collaborating on coursework projects and open-source work. If you have a project
      in mind or want to talk, send me a message.
    </Text>
  </Fragment>
);

export const ContactSection = ({ id, visible, sectionRef }) => {
  const [focused, setFocused] = useState(false);
  const titleId = `${id}-title`;

  return (
    <Section
      className={styles.contact}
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
          <div className={styles.content} ref={nodeRef}>
            <ContactText visible={transitionVisible} titleId={titleId} />
            <div className={styles.actions} data-visible={transitionVisible}>
              <Button href="/contact" icon="send">
                Send me a message
              </Button>
              <a className={styles.emailLink} href={`mailto:${CONTACT_EMAIL}`}>
                <span translate="no">{CONTACT_EMAIL}</span>
              </a>
            </div>
            <div className={styles.socials} data-visible={transitionVisible}>
              {socials.map(({ label, href, icon }) => (
                <Button key={label} secondary href={href} icon={icon}>
                  <span translate="no">{label}</span>
                </Button>
              ))}
            </div>
          </div>
        )}
      </Transition>
    </Section>
  );
};
