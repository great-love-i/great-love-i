import { DecoderText } from "~/components/decoder-text";
import { Divider } from "~/components/divider";
import { Heading } from "~/components/heading";
import { Link } from "~/components/link";
import { Section } from "~/components/section";
import { Text } from "~/components/text";
import { Transition } from "~/components/transition";
import { Fragment, useState } from "react";
import styles from "./education.module.css";

const entries = [
  { label: "Level", value: "Undergraduate" },
  {
    label: "Institution",
    value: "Lincoln International College",
    href: "https://licnepal.edu.np",
  },
  {
    label: "Program",
    value: "Bachelor of Computer Science Cyber Security & Network Technology (Hons)",
  },
  { label: "Started", value: "November 2025" },
  { label: "Career goal", value: "Cybersecurity professional" },
];

const EducationText = ({ visible, titleId }) => (
  <Fragment>
    <div aria-hidden="true" className={styles.index}>
      <Divider notchWidth="4rem" notchHeight="0.5rem" collapsed={!visible} collapseDelay={1000} />
      <span className={styles.indexNumber} data-visible={visible}>
        02
      </span>
    </div>
    <Heading className={styles.title} data-visible={visible} level={3} as="h2" id={titleId}>
      <DecoderText text="Education" start={visible} delay={500} />
    </Heading>
    <Text className={styles.description} data-visible={visible} size="l" as="p">
      I'm currently an undergraduate studying cyber security and networking. Coursework covers
      networks and systems, Linux and Windows Server administration, programming, databases, and
      security — plus maths, statistics, and professional skills.
    </Text>
  </Fragment>
);

export const Education = ({ id, visible, sectionRef }) => {
  const [focused, setFocused] = useState(false);
  const titleId = `${id}-title`;

  return (
    <Section
      className={styles.education}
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
            <EducationText visible={transitionVisible} titleId={titleId} />
            <div className={styles.layout}>
              <dl className={styles.rows}>
                {entries.map((entry, index) => (
                  <div
                    key={entry.label}
                    className={styles.row}
                    data-visible={transitionVisible}
                    style={{ transitionDelay: `${index * 120}ms` }}
                  >
                    <dt className={styles.label}>{entry.label}</dt>
                    <dd className={styles.value}>
                      {entry.href ? (
                        <Link href={entry.href}>
                          <span translate="no">{entry.value}</span>
                        </Link>
                      ) : (
                        entry.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}
      </Transition>
    </Section>
  );
};
