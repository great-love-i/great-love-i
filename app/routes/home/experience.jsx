import { Text } from "~/components/text";
import { RevealSection, SectionHeader } from "./section-shell";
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

export const Experience = ({ id, visible, sectionRef }) => (
  <RevealSection id={id} visible={visible} sectionRef={sectionRef} className={styles.experience}>
    {({ visible: transitionVisible, titleId }) => (
      <>
        <SectionHeader
          visible={transitionVisible}
          titleId={titleId}
          index="03"
          title="Experience"
          description="Coursework and self-learning outside class — mostly home labs and programming practice while I build fundamentals."
        />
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
      </>
    )}
  </RevealSection>
);
