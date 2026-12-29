/**
 * Business facts the legal pages rely on. Anything null is unconfirmed: the pages then
 * show it highlighted, carry a "Draft" notice and ask search engines not to list them.
 * Fill in all four before these pages go live.
 */
export const LEGAL = {
  // Registered name with its ending, for example "Example Homes LLC".
  businessName: null,
  // The state whose law applies, for example "Oregon".
  state: null,
  // Set to true once the owner has agreed the terms in src/routes/_site/refunds.jsx.
  refundTermsConfirmed: false,
  // The day the pages go live, for example "January 5, 2027".
  effectiveDate: null,
};

export const isLegalDraft = Object.values(LEGAL).some((value) => !value);

export const CONTACT_EMAIL = "support@havenrelocation.com";

export const LEGAL_LINKS = [
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Terms & Conditions", to: "/terms" },
  { label: "Refund Policy", to: "/refunds" },
  { label: "Cookie Policy", to: "/cookies" },
];
