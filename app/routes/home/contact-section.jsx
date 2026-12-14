import { Button } from "~/components/button";
import { socialLinks } from "~/layouts/navbar/nav-data";
import { RevealSection, SectionHeader } from "./section-shell";
import config from "~/config.json";
import styles from "./contact-section.module.css";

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
          <a className={styles.emailLink} href={`mailto:${config.email}`}>
            <span translate="no">{config.email}</span>
          </a>
        </div>
        <div className={styles.socials} data-visible={transitionVisible}>
          {socialLinks.map(({ label, url, icon }) => (
            <Button key={label} secondary href={url} icon={icon}>
              <span translate="no">{label}</span>
            </Button>
          ))}
        </div>
      </>
    )}
  </RevealSection>
);
