import { Button } from "~/components/button";
import { DecoderText } from "~/components/decoder-text";
import { Heading } from "~/components/heading";
import { Text } from "~/components/text";
import { Transition } from "~/components/transition";
import styles from "./error.module.css";

export function Error({ error }) {
  const flatlined = !error.status;

  const getMessage = () => {
    switch (error.status) {
      case 404:
        return {
          summary: "Page not found",
          message:
            "This page could not be found. The address may be wrong, or the page may have moved. Try the homepage, the experience section, or the contact page.",
        };
      case 405:
        return {
          summary: "Method not allowed",
          message: error.data,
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
      {flatlined && (
        <style
          dangerouslySetInnerHTML={{
            __html: `
            [data-theme='dark'] {
              --accent: oklch(69.27% 0.242 25.41);
            }
            [data-theme='light'] {
              --accent: oklch(56.29% 0.182 26.5);
            }
          `,
          }}
        />
      )}
      <Transition in>
        {({ visible }) => (
          <>
            <div className={styles.details}>
              <div className={styles.text}>
                {!flatlined && (
                  <Heading className={styles.title} data-visible={visible} level={0} weight="bold">
                    {error.status}
                  </Heading>
                )}
                {flatlined && (
                  <Heading
                    className={styles.titleFlatline}
                    data-visible={visible}
                    level={2}
                    as="h1"
                  >
                    <DecoderText text="Flatlined" start={visible} delay={300} />
                  </Heading>
                )}
                {!flatlined && (
                  <Heading className={styles.subheading} data-visible={visible} as="h2" level={4}>
                    <DecoderText text={summary} start={visible} delay={300} />
                  </Heading>
                )}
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
              <div className={styles.errorPanel} aria-hidden="true" focusable="false">
                <span className={styles.errorPanelCode}>{flatlined ? "0x00" : error.status}</span>
                <span className={styles.errorPanelLine}>
                  {flatlined
                    ? "signal lost"
                    : error.status === 404
                      ? "page not found"
                      : "access denied"}
                </span>
              </div>
            </div>
          </>
        )}
      </Transition>
    </section>
  );
}
