import { RevealSection, SectionHeader } from "./section-shell";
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

export const TechStack = ({ id, visible, sectionRef }) => (
  <RevealSection id={id} visible={visible} sectionRef={sectionRef} className={styles.stack}>
    {({ visible: transitionVisible, titleId }) => (
      <>
        <SectionHeader
          visible={transitionVisible}
          titleId={titleId}
          index="01"
          title="Tech stack"
          description="The languages and tools I use for coursework and personal projects."
        />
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
      </>
    )}
  </RevealSection>
);
