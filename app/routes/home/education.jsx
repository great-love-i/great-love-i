import { Link } from "~/components/link";
import { RevealSection, SectionHeader } from "./section-shell";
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

export const Education = ({ id, visible, sectionRef }) => (
  <RevealSection id={id} visible={visible} sectionRef={sectionRef} className={styles.education}>
    {({ visible: transitionVisible, titleId }) => (
      <>
        <SectionHeader
          visible={transitionVisible}
          titleId={titleId}
          index="02"
          title="Education"
          description="I'm currently an undergraduate studying cyber security and networking. Coursework covers networks and systems, Linux and Windows Server administration, programming, databases, and security — plus maths, statistics, and professional skills."
        />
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
      </>
    )}
  </RevealSection>
);
