import { Button } from "~/components/button";
import { Divider } from "~/components/divider";
import { Link } from "~/components/link";
import { Text } from "~/components/text";
import { RevealSection, SectionHeader } from "./section-shell";
import styles from "./profile.module.css";

export const Profile = ({ id, visible, sectionRef }) => (
  <RevealSection
    id={id}
    visible={visible}
    sectionRef={sectionRef}
    className={styles.profile}
    contentClassName={styles.content}
  >
    {({ visible: transitionVisible, titleId }) => (
      <div className={styles.column}>
        <div className={styles.tag} aria-hidden="true">
          <Divider
            notchWidth="4rem"
            notchHeight="0.5rem"
            collapsed={!transitionVisible}
            collapseDelay={1000}
          />
          <div className={styles.tagText} data-visible={transitionVisible}>
            About me
          </div>
        </div>
        <SectionHeader
          visible={transitionVisible}
          titleId={titleId}
          title="Hi there"
          titleClassName={styles.title}
        />
        <Text className={styles.description} data-visible={transitionVisible} size="l" as="p">
          I'm Sumit, a Bachelor of Computer Science Cyber Security &amp; Network Technology (Hons)
          student at{" "}
          <Link href="https://licnepal.edu.np">
            <span translate="no">Lincoln International College</span>
          </Link>{" "}
          in Kathmandu. My coursework covers secure architectures, low-level systems, and network
          protocols: how they work, how they fail, and how to make them harder to break. My code and
          experiments are on{" "}
          <Link href="https://github.com/great-love-i">
            <span translate="no">GitHub</span>
          </Link>
          .
        </Text>
        <Text className={styles.description} data-visible={transitionVisible} size="l" as="p">
          Alongside coursework, I am learning step by step — programming in Python and C++, Linux
          and networking labs at home, and how systems work underneath. If you are working on
          something open-source and want to collaborate, get in touch.
        </Text>
        <Button
          secondary
          className={styles.button}
          data-visible={transitionVisible}
          href="/contact"
          icon="send"
        >
          Send me a message
        </Button>
      </div>
    )}
  </RevealSection>
);
