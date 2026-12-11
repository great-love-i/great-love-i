import { DecoderText } from "~/components/decoder-text";
import { Divider } from "~/components/divider";
import { Heading } from "~/components/heading";
import { Section } from "~/components/section";
import { Text } from "~/components/text";
import { Transition } from "~/components/transition";
import { Fragment, useState } from "react";
import styles from "./tech-stack.module.css";

const groups = [
  { label: "Programming Languages", items: ["Python", "C++", "C"] },
  { label: "Web Development", items: ["HTML", "CSS", "JavaScript"] },
  { label: "Version Control", items: ["Git", "GitHub"] },
  { label: "Virtualization", items: ["UTM", "VMware", "Oracle VirtualBox"] },
  {
    label: "Operating Systems",
    items: ["Windows 11", "macOS", "Kali Linux", "Parrot Security OS"],
  },
  {
    label: "Security Tools",
    items: ["Wireshark", "Nmap", "Metasploitable", "Cisco Packet Tracer"],
  },
  { label: "Code Editors", items: ["Dev-C++", "Sublime Text", "VS Code"] },
];

const TechStackText = ({ visible, titleId }) => (
  <Fragment>
    <div aria-hidden="true" className={styles.index}>
      <Divider notchWidth="4rem" notchHeight="0.5rem" collapsed={!visible} collapseDelay={1000} />
      <span className={styles.indexNumber} data-visible={visible}>
        01
      </span>
    </div>
    <Heading className={styles.title} data-visible={visible} level={3} as="h2" id={titleId}>
      <DecoderText text="Tech stack" start={visible} delay={500} />
    </Heading>
    <Text className={styles.description} data-visible={visible} size="l" as="p">
      The languages and tools I use for coursework and personal projects.
    </Text>
  </Fragment>
);

export const TechStack = ({ id, visible, sectionRef }) => {
  const [focused, setFocused] = useState(false);
  const titleId = `${id}-title`;

  return (
    <Section
      className={styles.stack}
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
            <TechStackText visible={transitionVisible} titleId={titleId} />
            <div className={styles.layout}>
              <div className={styles.rows}>
                {groups.map((group, index) => (
                  <div
                    key={group.label}
                    className={styles.row}
                    data-visible={transitionVisible}
                    style={{ transitionDelay: `${index * 120}ms` }}
                  >
                    <h3 className={styles.cardTitle}>{group.label}</h3>
                    <ul className={styles.list}>
                      {group.items.map((item) => (
                        <li key={item} className={styles.item}>
                          <span className={styles.itemInner}>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Transition>
    </Section>
  );
};
