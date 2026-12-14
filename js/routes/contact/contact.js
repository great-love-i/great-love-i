import { h, on } from "../../dom.js";
import { config, siteUrl } from "../../config.js";
import { createButton } from "../../components/button.js";
import { createDecoderText } from "../../components/decoder-text.js";
import { createDivider } from "../../components/divider.js";
import { createFooter } from "../../components/footer.js";
import { createHeading } from "../../components/heading.js";
import { createInput } from "../../components/input.js";
import { createSection } from "../../components/section.js";
import { createText } from "../../components/text.js";
import { createTransition } from "../../components/transition.js";
import { createVisuallyHidden } from "../../components/visually-hidden.js";
import { createFormInput } from "../../store.js";
import { delay } from "../../utils/delay.js";
import { cssProps, msToNum, numToMs } from "../../utils/style.js";
import { durationM, durationS, durationXS } from "../../utils/theme-tokens.js";

const styles = {
  contact: "contact-contact",
  form: "contact-form",
  title: "contact-title",
  divider: "contact-divider",
  input: "contact-input",
  button: "contact-button",
  formActions: "contact-formActions",
  close: "contact-close",
  complete: "contact-complete",
  completeTitle: "contact-completeTitle",
  completeText: "contact-completeText",
  completeButton: "contact-completeButton",
  hint: "contact-hint",
  completeEmail: "contact-completeEmail",
  completeActions: "contact-completeActions",
  footer: "contact-footer",
};

const MAX_EMAIL_LENGTH = 512;
const MAX_MESSAGE_LENGTH = 4096;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTACT_EMAIL = config.email;

function getDelay(delayMs, offset = numToMs(0), multiplier = 1) {
  const numDelay = msToNum(delayMs) * multiplier;
  return cssProps({ delay: numToMs((msToNum(offset) + numDelay).toFixed(0)) });
}

export function createContact() {
  const email = createFormInput("");
  const message = createFormInput("");
  const initDelay = durationS;
  let errors = {};
  let destroyed = false;
  let sent = false;
  let copied = false;
  let copyFailed = false;
  let copyTimeout;

  const section = createSection({ className: styles.contact });
  const sectionEl = section.el;

  let emailInput;
  let messageInput;
  let copyButton;
  let statusSpan;

  function refreshFieldErrors() {
    emailInput?.setError(errors.email || email.error || undefined);
    messageInput?.setError(errors.message || message.error || undefined);
  }

  const offEmailField = email.subscribe(refreshFieldErrors);
  const offMessageField = message.subscribe(refreshFieldErrors);

  function renderCopyState() {
    if (copyButton?.textEl) {
      copyButton.textEl.textContent = copied
        ? "Copied"
        : copyFailed
          ? "Copy failed — try again"
          : "Copy email address";
    }
    if (statusSpan) {
      statusSpan.textContent = copied
        ? "Email address copied."
        : copyFailed
          ? "Copy failed. The email address is shown above."
          : "";
    }
  }

  async function handleCopyEmail() {
    try {
      // Race a timeout: a clipboard promise that never settles must still
      // fall into the failure state instead of leaving the button dead.
      await Promise.race([
        navigator.clipboard.writeText(CONTACT_EMAIL),
        delay(3000).then(() => {
          throw new Error("clipboard write timed out");
        }),
      ]);
      copied = true;
      copyFailed = false;
    } catch {
      copied = false;
      copyFailed = true;
    }
    if (destroyed) return;
    renderCopyState();
    clearTimeout(copyTimeout);
    if (copied) {
      copyTimeout = setTimeout(() => {
        copied = false;
        renderCopyState();
      }, 3000);
    }
  }

  let formTransition;
  let completeTransition;

  function setSent(next) {
    sent = next;
    formTransition.setIn(!sent);
    completeTransition.setIn(sent);
    // Keep DOM order form/complete panels before footer (grid areas own layout).
    sectionEl.append(footer.el);
    if (sent) {
      // setIn above mounts the complete panel synchronously, so its
      // heading exists now; move focus straight to it.
      document.getElementById("contact-complete-title")?.focus();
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

    errors = nextErrors;
    refreshFieldErrors();

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalidId = nextErrors.email ? "contact-email" : "contact-message";
      document.getElementById(firstInvalidId)?.focus();
      return;
    }

    // Frontend-only: hand the composed message off to the visitor's mail app
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  }

  // --- Form panel (Transition unmount in={!sent} timeout 1600)
  let formEl = null;
  const titleDecoder = createDecoderText({ text: "Say hello", start: false, delay: 300 });
  const titleHeading = createHeading({
    level: 2,
    as: "h1",
    className: styles.title,
    attrs: { "data-status": "exited", style: getDelay(durationXS, initDelay, 0.3) },
    children: [titleDecoder.el],
  });
  const divider = createDivider({
    className: styles.divider,
    attrs: { "data-status": "exited", style: getDelay(durationXS, initDelay, 0.4) },
  });

  emailInput = createInput({
    required: true,
    className: styles.input,
    attrs: { "data-status": "exited", style: getDelay(durationXS, initDelay) },
    autoComplete: "email",
    label: "Your email",
    type: "email",
    name: "email",
    maxLength: MAX_EMAIL_LENGTH,
    spellCheck: false,
    value: "",
    hintId: "contact-hint",
    enterKeyHint: "next",
    id: "contact-email",
    onKeyDown: (event) => {
      if (event.key === "Enter" && !event.isComposing && event.keyCode !== 229) {
        event.preventDefault();
        document.getElementById("contact-message")?.focus();
      }
    },
    onChange: (event) => {
      email.onChange(event);
      const value = event.target.value.trim();
      errors = {
        ...errors,
        email: EMAIL_PATTERN.test(value) ? undefined : errors.email,
      };
      refreshFieldErrors();
    },
    onBlur: (event) => email.onBlur(event),
    onInvalid: (event) => email.onInvalid(event),
  });

  messageInput = createInput({
    required: true,
    multiline: true,
    className: styles.input,
    attrs: { "data-status": "exited", style: getDelay(durationS, initDelay) },
    autoComplete: "off",
    label: "Message",
    name: "message",
    maxLength: MAX_MESSAGE_LENGTH,
    enterKeyHint: "send",
    value: "",
    hintId: "contact-hint",
    id: "contact-message",
    onChange: (event) => {
      message.onChange(event);
      if (event.target.value.trim()) {
        errors = { ...errors, message: undefined };
      }
      refreshFieldErrors();
    },
    onBlur: (event) => message.onBlur(event),
    onInvalid: (event) => message.onInvalid(event),
  });

  const sendButton = createButton({
    className: styles.button,
    icon: "send",
    type: "submit",
    enterKeyHint: "send",
    attrs: { "data-status": "exited", style: getDelay(durationM, initDelay) },
    children: "Send message",
  });
  const backButton = createButton({
    secondary: true,
    className: styles.button,
    href: siteUrl(""),
    icon: "chevron-left",
    attrs: { "data-status": "exited", style: getDelay(durationM, initDelay) },
    children: "Back",
  });

  let offSubmit = null;
  formTransition = createTransition({
    in: true,
    unmount: true,
    timeout: 1600,
    parent: sectionEl,
    render: ({ nodeRef }) => {
      formEl = h(
        "form",
        { class: styles.form, novalidate: true },
        titleHeading.el,
        divider.el,
        emailInput.el,
        messageInput.el,
        h(
          "p",
          {
            class: styles.hint,
            id: "contact-hint",
            "data-status": "exited",
            style: getDelay(durationS, initDelay),
          },
          "Opens your mail app with this message ready to send.",
        ),
        h(
          "p",
          {
            class: styles.completeEmail,
            "data-status": "exited",
            style: getDelay(durationS, initDelay),
          },
          "Prefer email directly? ",
          h("a", { href: `mailto:${CONTACT_EMAIL}` }, h("span", { translate: "no" }, CONTACT_EMAIL)),
        ),
        h("div", { class: styles.formActions }, backButton.el, sendButton.el),
      );
      nodeRef.current = formEl;
      // Attach per mount: the form element is rebuilt on remount after
      // Edit message, and the listener must follow it.
      offSubmit?.();
      offSubmit = on(formEl, "submit", handleSubmit);
      return formEl;
    },
    update: ({ status }) => {
      formEl?.querySelectorAll("[data-status]").forEach((node) => {
        node.dataset.status = status;
      });
      // Exiting/exited panels stay mounted during the fade; keep their
      // controls out of the tab order while invisible.
      if (formEl) formEl.inert = status === "exited" || status === "exiting";
      titleDecoder.setStart(status !== "exited");
    },
  });

  // --- Complete panel (Transition unmount in={sent})
  let completeEl = null;
  const completeTitle = createHeading({
    level: 3,
    as: "h2",
    className: styles.completeTitle,
    attrs: { id: "contact-complete-title", tabindex: "-1", "data-status": "exited" },
    children: "Opening your mail app",
  });
  const completeText = createText({
    size: "l",
    as: "p",
    className: styles.completeText,
    attrs: { "data-status": "exited", style: getDelay(durationXS) },
    children:
      "Your mail app should now have the message ready to send there. If nothing opened, nothing was sent from this page — send your message to the address below instead.",
  });

  copyButton = createButton({
    secondary: true,
    onClick: () => {
      handleCopyEmail();
    },
    children: "Copy email address",
  });
  const handleEditMessage = () => {
    // Form remounts synchronously inside setIn; focus it directly.
    setSent(false);
    if (!destroyed) document.getElementById("contact-email")?.focus();
  };
  const editButton = createButton({
    secondary: true,
    iconHoverShift: true,
    icon: "chevron-right",
    onClick: handleEditMessage,
    children: "Edit message",
  });
  const closeButton = createButton({
    iconOnly: true,
    icon: "close",
    className: styles.close,
    attrs: { "aria-label": "Back to edit message" },
    onClick: handleEditMessage,
  });

  statusSpan = h("span", { role: "status" }, "");
  const statusHidden = createVisuallyHidden({ children: [statusSpan] });

  const completeBackButton = createButton({
    secondary: true,
    iconHoverShift: true,
    className: styles.completeButton,
    href: siteUrl(""),
    icon: "chevron-right",
    attrs: { "data-status": "exited", style: getDelay(durationM) },
    children: "Back to homepage",
  });

  completeTransition = createTransition({
    in: false,
    unmount: true,
    parent: sectionEl,
    render: ({ nodeRef }) => {
      completeEl = h(
        "div",
        { class: styles.complete },
        closeButton.el,
        completeTitle.el,
        completeText.el,
        h(
          "p",
          { class: styles.completeEmail },
          h("a", { href: `mailto:${CONTACT_EMAIL}` }, h("span", { translate: "no" }, CONTACT_EMAIL)),
        ),
        h("div", { class: styles.completeActions }, copyButton.el, editButton.el),
        statusHidden.el,
        completeBackButton.el,
      );
      nodeRef.current = completeEl;
      return completeEl;
    },
    update: ({ status }) => {
      completeEl?.querySelectorAll("[data-status]").forEach((node) => {
        node.dataset.status = status;
      });
      if (completeEl) completeEl.inert = status === "exited" || status === "exiting";
    },
  });

  const footer = createFooter({ className: styles.footer });
  sectionEl.append(footer.el);

  return {
    el: sectionEl,
    destroy() {
      destroyed = true;
      clearTimeout(copyTimeout);
      offSubmit?.();
      offEmailField();
      offMessageField();
      formTransition.destroy();
      completeTransition.destroy();
      titleDecoder.destroy();
      titleHeading.destroy();
      divider.destroy();
      emailInput.destroy();
      messageInput.destroy();
      sendButton.destroy();
      backButton.destroy();
      completeTitle.destroy();
      completeText.destroy();
      copyButton.destroy();
      editButton.destroy();
      closeButton.destroy();
      statusHidden.destroy();
      completeBackButton.destroy();
      footer.destroy();
      section.destroy();
    },
  };
}
