import { h } from "../../dom.js";
import { createRevealSection, createSectionHeader } from "./section-shell.js";

const styles = {
  identity: "idp-identity",
  rows: "idp-rows",
  row: "idp-row",
  label: "idp-label",
  value: "idp-value",
};

const entries = [
  { label: "Goal", value: "IAM (Identity and Access Management) professional" },
  { label: "IAM", value: "RBAC, ABAC, SSO" },
  { label: "Authentication", value: "MFA, OAuth 2.0, OpenID Connect" },
  { label: "Directory services", value: "Active Directory, LDAP" },
  { label: "Programming", value: "Python" },
  { label: "Security", value: "Access Control, Least Privilege" },
  {
    label: "Platforms",
    value: "Microsoft Entra ID, Microsoft Azure, Okta, CyberArk, Auth0, JumpCloud",
  },
];

function createIdentityContent(api) {
  const header = createSectionHeader({
    titleId: api.titleId,
    title: "Identity & access",
    description:
      "Identity and access management: who can access what, how sign-in is verified, and which tools enforce it.",
    api,
  });

  const rowsEl = h(
    "dl",
    { class: styles.rows },
    entries.map((entry, index) =>
      h(
        "div",
        {
          class: styles.row,
          "data-visible": "false",
          style: { transitionDelay: `${index * 120}ms` },
        },
        h("dt", { class: styles.label }, entry.label),
        h("dd", { class: styles.value }, entry.value),
      ),
    ),
  );

  const fragment = document.createDocumentFragment();
  fragment.append(header.el, rowsEl);

  return {
    el: fragment,
    className: styles.identity,
    destroy() {
      header.destroy();
    },
  };
}

// RevealSection wrapper (className known before children build).
export function createIdentitySection({ id }) {
  let built = null;
  const reveal = createRevealSection({
    id,
    className: styles.identity,
    children(api) {
      built = createIdentityContent(api);
      return built;
    },
  });
  return {
    el: reveal.el,
    setVisible: (v) => reveal.setVisible(v),
    destroy: () => reveal.destroy(),
  };
}
