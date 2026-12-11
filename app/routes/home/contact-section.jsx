import { Button } from "~/components/button";
import { RevealSection, SectionHeader } from "./section-shell";
import config from "~/config.json";
import styles from "./contact-section.module.css";

const CONTACT_EMAIL = "sumitsharma9753108@gmail.com";

const socials = [
  { label: "GitHub", href: `https://github.com/${config.github}`, icon: "github" },
  { label: "LinkedIn", href: `https://www.linkedin.com/in/${config.linkedin}`, icon: "linkedin" },
  { label: "Instagram", href: `https://www.instagram.com/${config.instagram}`, icon: "instagram" },
];

export const ContactSection = ({ id, visible, sectionRef }) => (
  <RevealSection
    id={id}
    visible={visible}
    sectionRef={sectionRef}
    className={styles.contact}
    contentClassName={styles.content}
  >
    {({ visible: transitionVisible, titleId }) => (
      <>
        <SectionHeader
          visible={transitionVisible}
          titleId={titleId}
          index="04"
          title="Contact"
          description="I am open to collaborating on coursework projects and open-source work. If you have a project in mind or want to talk, send me a message."
          descriptionClassName={styles.description}
        />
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
      </>
    )}
  </RevealSection>
);
