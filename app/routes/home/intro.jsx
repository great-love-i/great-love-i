import { Button } from "~/components/button";
import { DecoderText } from "~/components/decoder-text";
import { Heading } from "~/components/heading";
import { Section } from "~/components/section";
import { Transition } from "~/components/transition";
import { VisuallyHidden } from "~/components/visually-hidden";
import { Link as RouterLink } from "@remix-run/react";
import { useScrollToHash } from "~/hooks";
import { Suspense, lazy, useEffect, useState } from "react";
import config from "~/config.json";
import { useHydrated } from "~/hooks/useHydrated";
import screenTexture from "~/assets/macbook-terminal.png";
import styles from "./intro.module.css";

const DisplacementSphere = lazy(() =>
  import("./displacement-sphere").then((module) => ({ default: module.DisplacementSphere })),
);
const MacBook = lazy(() => import("./macbook").then((module) => ({ default: module.MacBook })));

export function Intro({ id, sectionRef, scrollIndicatorHidden, ...rest }) {
  const titleId = `${id}-title`;
  const scrollToHash = useScrollToHash();
  const isHydrated = useHydrated();
  const [idleReady, setIdleReady] = useState(false);

  // Defer the decorative sphere chunk until idle so hero text paints first
  useEffect(() => {
    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(() => setIdleReady(true), { timeout: 1500 });
      return () => window.cancelIdleCallback(idleId);
    }
    const timeoutId = setTimeout(() => setIdleReady(true), 600);
    return () => clearTimeout(timeoutId);
  }, []);

  const handleScrollClick = (event) => {
    event.preventDefault();
    scrollToHash(event.currentTarget.href);
  };

  return (
    <Section
      className={styles.intro}
      as="section"
      ref={sectionRef}
      id={id}
      aria-labelledby={titleId}
      tabIndex={-1}
      {...rest}
    >
      <Transition in timeout={3000}>
        {({ visible, status }) => (
          <>
            {isHydrated && idleReady && (
              <Suspense>
                <DisplacementSphere />
              </Suspense>
            )}
            <div className={styles.heroRow}>
              <div className={styles.macbookWrap}>
                {isHydrated && (
                  <Suspense>
                    <MacBook
                      textureSrc={screenTexture}
                      alt="MacBook showing a Kali Linux terminal with home networking lab commands: nmap scan, python port scanner, tcpdump, and ip route"
                      decorative={false}
                    />
                  </Suspense>
                )}
              </div>
              <header className={styles.text}>
                <Heading
                  level={0}
                  as="h1"
                  className={styles.title}
                  data-visible={visible}
                  id={titleId}
                >
                  <DecoderText
                    className={styles.word}
                    text={config.name}
                    start={visible}
                    delay={200}
                  />
                </Heading>
                <p className={styles.subline} data-visible={visible}>
                  Bachelor of Computer Science (Cyber Security &amp; Network Technology) student in
                  Kathmandu
                </p>
                <div className={styles.ctaRow}>
                  <Button href="/#experience" className={styles.cta} onClick={handleScrollClick}>
                    Projects
                  </Button>
                  <Button href="/contact" className={styles.ctaSecondary}>
                    Contact
                  </Button>
                </div>
              </header>
            </div>
            <RouterLink
              to="/#about"
              className={styles.scrollIndicator}
              data-status={status}
              data-hidden={scrollIndicatorHidden}
              onClick={handleScrollClick}
            >
              <VisuallyHidden>Scroll to about</VisuallyHidden>
              <span aria-hidden="true" className={styles.scrollLabel}>
                Scroll
              </span>
            </RouterLink>
          </>
        )}
      </Transition>
    </Section>
  );
}
