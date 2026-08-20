/**
 * The contact enquiry contract.
 *
 * Deliberately shared by the form and the route handler so the two can never
 * drift apart — but the server calls `validateEnquiry` again on every request
 * regardless. Client-side validation is a courtesy to the visitor; it is not
 * a control, because anyone can POST straight at the endpoint.
 *
 * No secrets here: this module is imported by a client component.
 */

export type Enquiry = {
  name: string;
  email: string;
  company: string;
  interests: string[];
  budget: string;
  message: string;
};

/**
 * Hard caps. Present so a single request cannot push a megabyte of text into
 * an email body, and so nothing unbounded reaches the provider.
 */
export const LIMITS = {
  name: 120,
  email: 200,
  company: 160,
  budget: 40,
  message: 4000,
  interests: 12,
  /** Total accepted request body, enforced before parsing. */
  bodyBytes: 16_000,
} as const;

export const MIN_MESSAGE = 20;

/** Name of the honeypot input. Must arrive empty. */
export const HONEYPOT_FIELD = "website";

/**
 * A human cannot read the page, decide to write, and submit in under this.
 * Bots routinely post within milliseconds of load.
 */
export const MIN_ELAPSED_MS = 2_500;

/** Pragmatic, not RFC 5322 — the real proof is that the reply arrives. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ValidationResult =
  | { ok: true; value: Enquiry }
  | { ok: false; errors: Record<string, string> };

/**
 * Validate and normalise an enquiry.
 *
 * Values are trimmed and truncated rather than rejected on length, so a long
 * message is delivered clipped instead of silently lost.
 */
export function validateEnquiry(input: Partial<Record<keyof Enquiry, unknown>>): ValidationResult {
  const errors: Record<string, string> = {};

  const str = (v: unknown, max: number) =>
    typeof v === "string" ? v.trim().slice(0, max) : "";

  const name = str(input.name, LIMITS.name);
  const email = str(input.email, LIMITS.email);
  const company = str(input.company, LIMITS.company);
  const budget = str(input.budget, LIMITS.budget);
  const message = str(input.message, LIMITS.message);

  const interests = Array.isArray(input.interests)
    ? input.interests
        .filter((i): i is string => typeof i === "string")
        .slice(0, LIMITS.interests)
        .map((i) => i.trim().slice(0, 80))
        .filter(Boolean)
    : [];

  if (!name) errors.name = "Add your name so we know who we are replying to.";
  if (!email) errors.email = "We need an email address to reply to.";
  else if (!EMAIL_RE.test(email))
    errors.email = "That email address is not complete.";
  if (message.length < MIN_MESSAGE)
    errors.message =
      "Give us a couple of sentences on what you are trying to build.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { name, email, company, interests, budget, message } };
}

/**
 * Strip anything that could break out of an email header.
 *
 * The enquirer's name goes into the Subject and their address into Reply-To.
 * CR/LF in either is the classic header-injection vector, so both are
 * flattened before they ever reach the provider.
 */
export function headerSafe(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim();
}
