import { DecoderText } from "~/components/decoder-text";
import { Divider } from "~/components/divider";
import { Heading } from "~/components/heading";
import { Section } from "~/components/section";
import { Text } from "~/components/text";
import { Transition } from "~/components/transition";
import { Fragment, useState } from "react";
import styles from "./experience.module.css";

const entries = [
  {
    title: "Home networking lab",
    tag: "Independent practice",
    text: "Host discovery, routing tables, and packet capture on Kali Linux while I study TCP/IP, DNS, and HTTP.",
  },
  {
    title: "Programming coursework",
    tag: "Coursework",
    text: "Python, C++, and NASM assembly, from packet parsers and scanners to bare-metal hello-world programs.",
  },
  {
    title: "Security fundamentals",
    tag: "Coursework",
    text: "Learning information assurance, network security, and ethical hacking fundamentals alongside my degree modules.",
  },
  {
    title: "Linux environment",
    tag: "Daily environment",
    text: "Kali Linux is my daily environment for coursework and labs. I use Git and GitHub for project work.",
  },
];

const ExperienceText = ({ visible, titleId }) => (
  <Fragment>
    <div aria-hidden="true" className={styles.index}>
      <Divider notchWidth="4rem" notchHeight="0.5rem" collapsed={!visible} collapseDelay={1000} />
      <span className={styles.indexNumber} data-visible={visible}>
        03
      </span>
    </div>
    <Heading className={styles.title} data-visible={visible} level={3} as="h2" id={titleId}>
      <DecoderText text="Experience" start={visible} delay={500} />
    </Heading>
    <Text className={styles.description} data-visible={visible} size="l" as="p">
      Coursework and self-learning outside class — mostly home labs and programming practice while I
      build fundamentals.
    </Text>
  </Fragment>
);

export const Experience = ({ id, visible, sectionRef }) => {
  const [focused, setFocused] = useState(false);
  const titleId = `${id}-title`;

  return (
    <Section
      className={styles.experience}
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
            <ExperienceText visible={transitionVisible} titleId={titleId} />
            <div className={styles.layout}>
              <ul className={styles.list}>
                {entries.map((entry, index) => (
                  <li
                    key={entry.title}
                    className={styles.entry}
                    data-visible={transitionVisible}
                    style={{ transitionDelay: `${index * 120}ms` }}
                  >
                    <div className={styles.entryHead}>
                      <h3 className={styles.entryTitle}>{entry.title}</h3>
                      <span className={styles.tag}>
                        <span className={styles.tagInner}>{entry.tag}</span>
                      </span>
                    </div>
                    <Text as="p" className={styles.entryText}>
                      {entry.text}
                    </Text>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Transition>
    </Section>
  );
};
