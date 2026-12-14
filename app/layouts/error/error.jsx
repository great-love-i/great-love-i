import { Button } from "~/components/button";
import { DecoderText } from "~/components/decoder-text";
import { Heading } from "~/components/heading";
import { Text } from "~/components/text";
import { Transition } from "~/components/transition";
import styles from "./error.module.css";

export function Error({ error }) {
  const getMessage = () => {
    switch (error.status) {
      case 404:
        return {
          summary: "Page not found",
          message:
            "This page could not be found. The address may be wrong, or the page may have moved. Try the homepage, the experience section, or the contact page.",
        };
      default:
        return {
          summary: "Something went wrong",
          message:
            "Something went wrong on this page. Try the homepage instead, or contact me if the problem keeps happening.",
        };
    }
  };

  const { summary, message } = getMessage();

  return (
    <section className={styles.page}>
      <Transition in>
        {({ visible }) => (
          <>
            <div className={styles.details}>
              <div className={styles.text}>
                <Heading className={styles.title} data-visible={visible} level={0} weight="bold">
                  {error.status}
                </Heading>
                <Heading className={styles.subheading} data-visible={visible} as="h2" level={4}>
                  <DecoderText text={summary} start={visible} delay={300} />
                </Heading>
                <Text className={styles.description} data-visible={visible} as="p">
                  {message}
                </Text>
                <Button
                  secondary
                  iconHoverShift
                  className={styles.button}
                  data-visible={visible}
                  href="/"
                  icon="chevron-right"
                >
                  Back to homepage
                </Button>
                <div className={styles.links}>
                  <Button secondary iconHoverShift href="/#experience" icon="chevron-right">
                    View experience
                  </Button>
                  <Button secondary iconHoverShift href="/contact" icon="chevron-right">
                    Contact
                  </Button>
                </div>
              </div>
            </div>

            <div className={styles.videoContainer} data-visible={visible}>
              <div className={styles.errorPanel} aria-hidden="true">
                <span className={styles.errorPanelCode}>{error.status}</span>
                <span className={styles.errorPanelLine}>
                  {error.status === 404 ? "page not found" : "access denied"}
                </span>
              </div>
            </div>
          </>
        )}
      </Transition>
    </section>
  );
}
