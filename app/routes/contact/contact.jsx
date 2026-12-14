import { Button } from "~/components/button";
import { DecoderText } from "~/components/decoder-text";
import { Divider } from "~/components/divider";
import { Footer } from "~/components/footer";
import { Heading } from "~/components/heading";
import { Input } from "~/components/input";
import { Section } from "~/components/section";
import { Text } from "~/components/text";
import { tokens } from "~/components/theme-provider/theme";
import { Transition } from "~/components/transition";
import { useFormInput } from "~/hooks";
import config from "~/config.json";
import { VisuallyHidden } from "~/components/visually-hidden";
import { useEffect, useState } from "react";
import { cssProps, msToNum, numToMs } from "~/utils/style";
import styles from "./contact.module.css";

const MAX_EMAIL_LENGTH = 512;
const MAX_MESSAGE_LENGTH = 4096;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTACT_EMAIL = config.email;

export const Contact = () => {
  const email = useFormInput("");
  const message = useFormInput("");
  const initDelay = tokens.base.durationS;
  const [errors, setErrors] = useState(/** @type {{ email?: string, message?: string }} */ ({}));
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timeoutId = setTimeout(() => setCopied(false), 3000);
    return () => clearTimeout(timeoutId);
  }, [copied]);

  // Move focus to the success heading when the form swaps out;
  // autoFocus does not fire reliably inside Transition
  useEffect(() => {
    if (!sent) return undefined;
    const timeoutId = setTimeout(
      () => document.getElementById("contact-complete-title")?.focus(),
      50,
    );
    return () => clearTimeout(timeoutId);
  }, [sent]);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setCopyFailed(false);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};
    const trimmedEmail = email.value.trim();

    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!message.value.trim()) {
      nextErrors.message = "Please enter a message.";
    }

    if (email.value.length > MAX_EMAIL_LENGTH) {
      nextErrors.email = `Email address must be shorter than ${MAX_EMAIL_LENGTH} characters.`;
    }

    if (message.value.length > MAX_MESSAGE_LENGTH) {
      nextErrors.message = `Message must be shorter than ${MAX_MESSAGE_LENGTH} characters.`;
    }

    const subject = encodeURIComponent(`Portfolio message from ${trimmedEmail}`);
    const body = encodeURIComponent(`From: ${trimmedEmail}\n\n${message.value}`);

    // Mail apps limit mailto URL length. Encoded text can be far longer
    // than raw characters (emoji encode to 12 chars each).
    if (subject.length + body.length > 2000) {
      nextErrors.message = "Message is too long for your mail app. Shorten it or email directly.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalidId = nextErrors.email ? "contact-email" : "contact-message";
      document.getElementById(firstInvalidId)?.focus();
      return;
    }

    // Frontend-only: hand the composed message off to the visitor's mail app
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  }

  return (
    <Section className={styles.contact}>
      <Transition unmount in={!sent} timeout={1600}>
        {({ status, nodeRef }) => (
          <form className={styles.form} onSubmit={handleSubmit} ref={nodeRef} noValidate>
            <Heading
              className={styles.title}
              data-status={status}
              level={2}
              as="h1"
              style={getDelay(tokens.base.durationXS, initDelay, 0.3)}
            >
              <DecoderText text="Say hello" start={status !== "exited"} delay={300} />
            </Heading>
            <Divider
              className={styles.divider}
              data-status={status}
              style={getDelay(tokens.base.durationXS, initDelay, 0.4)}
            />
            <Input
              required
              className={styles.input}
              data-status={status}
              style={getDelay(tokens.base.durationXS, initDelay)}
              autoComplete="email"
              label="Your email"
              type="email"
              name="email"
              maxLength={MAX_EMAIL_LENGTH}
              spellCheck={false}
              {...email}
              hintId="contact-hint"
              enterKeyHint="next"
              id="contact-email"
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.isComposing && event.keyCode !== 229) {
                  event.preventDefault();
                  document.getElementById("contact-message")?.focus();
                }
              }}
              onChange={(event) => {
                email.onChange(event);
                const value = event.target.value.trim();
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  email: EMAIL_PATTERN.test(value) ? undefined : prevErrors.email,
                }));
              }}
              error={errors.email || email.error || undefined}
            />
            <Input
              required
              multiline
              className={styles.input}
              data-status={status}
              style={getDelay(tokens.base.durationS, initDelay)}
              autoComplete="off"
              label="Message"
              name="message"
              maxLength={MAX_MESSAGE_LENGTH}
              {...message}
              hintId="contact-hint"
              id="contact-message"
              onChange={(event) => {
                message.onChange(event);
                if (event.target.value.trim()) {
                  setErrors((prevErrors) => ({ ...prevErrors, message: undefined }));
                }
              }}
              error={errors.message || message.error || undefined}
            />
            <p className={styles.hint} id="contact-hint">
              Opens your mail app with this message ready to send.
            </p>
            <Button
              className={styles.button}
              data-status={status}
              style={getDelay(tokens.base.durationM, initDelay)}
              icon="send"
              type="submit"
              enterKeyHint="send"
            >
              Send message
            </Button>
          </form>
        )}
      </Transition>
      <Transition unmount in={sent}>
        {({ status, nodeRef }) => (
          <div className={styles.complete} aria-live="polite" ref={nodeRef}>
            <Heading
              level={3}
              as="h1"
              id="contact-complete-title"
              tabIndex={-1}
              className={styles.completeTitle}
              data-status={status}
            >
              Opening your mail app
            </Heading>
            <Text
              size="l"
              as="p"
              className={styles.completeText}
              data-status={status}
              style={getDelay(tokens.base.durationXS)}
            >
              Your mail app should now have the message ready to send there. If nothing opened,
              nothing was sent from this page — send your message to the address below instead.
            </Text>
            <p className={styles.completeEmail}>
              <a href={`mailto:${CONTACT_EMAIL}`}>
                <span translate="no">{CONTACT_EMAIL}</span>
              </a>
            </p>
            <div className={styles.completeActions}>
              <Button secondary onClick={handleCopyEmail}>
                {copied ? "Copied" : copyFailed ? "Copy failed — try again" : "Copy email address"}
              </Button>
              <Button
                secondary
                iconHoverShift
                icon="chevron-right"
                onClick={() => {
                  setSent(false);
                  requestAnimationFrame(() =>
                    requestAnimationFrame(() => document.getElementById("contact-email")?.focus()),
                  );
                }}
              >
                Edit message
              </Button>
            </div>
            <VisuallyHidden>
              <span role="status">
                {copied
                  ? "Email address copied."
                  : copyFailed
                    ? "Copy failed. The email address is shown above."
                    : ""}
              </span>
            </VisuallyHidden>
            <Button
              secondary
              iconHoverShift
              className={styles.completeButton}
              data-status={status}
              style={getDelay(tokens.base.durationM)}
              href="/"
              icon="chevron-right"
            >
              Back to homepage
            </Button>
          </div>
        )}
      </Transition>
      <Footer className={styles.footer} />
    </Section>
  );
};

function getDelay(delayMs, offset = numToMs(0), multiplier = 1) {
  const numDelay = msToNum(delayMs) * multiplier;
  return cssProps({ delay: numToMs((msToNum(offset) + numDelay).toFixed(0)) });
}
