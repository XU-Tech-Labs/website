import "server-only";

/**
 * Transactional email.
 *
 * `import "server-only"` at the top is the guarantee that matters: if anyone
 * ever imports this from a client component, the build fails rather than
 * quietly shipping MAIL_API_KEY to the browser.
 *
 * Talks to the provider's REST API directly instead of pulling in an SDK.
 * One POST is not worth a dependency — and every dependency in a file that
 * handles an API key is supply-chain surface.
 *
 * Provider-agnostic on purpose: swapping Resend for Postmark or SES is a
 * change to `send()` and nothing else. Everything above this file deals in
 * `MailMessage`.
 */

const ENDPOINT = "https://api.resend.com/emails";

export type MailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
  /** Hitting Reply should reach the enquirer, not the no-reply sender. */
  replyTo?: string;
};

export type MailConfig = {
  apiKey: string;
  /** Must be on a domain verified with the provider, or nothing sends. */
  from: string;
  /** Where enquiries land. */
  to: string;
};

/**
 * Read and validate configuration.
 *
 * Returns null rather than throwing so the caller can answer with a clean
 * 503 and let the form show its fallback. A missing key is a deployment
 * mistake, and the visitor must never be told their message was sent when
 * it was not.
 */
export function readMailConfig(): MailConfig | null {
  const apiKey = process.env.MAIL_API_KEY?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  if (!apiKey || !from || !to) return null;
  return { apiKey, from, to };
}

/**
 * Mailboxes that conventionally accept nothing.
 *
 * This exists because the failure it catches is invisible from our side: the
 * form works, the enquiry lands, the acknowledgement sends — and only when a
 * customer hits Reply do they get "address not found". Nobody finds that by
 * testing the form; you find it by losing a lead.
 */
const UNMONITORED = /^(no-?reply|do-?not-?reply|donotreply|bounce|mailer-daemon)@/i;

/** Pull `a@b.c` out of either `a@b.c` or `Name <a@b.c>`. */
function addressOf(from: string) {
  return (from.match(/<([^>]+)>/)?.[1] ?? from).trim();
}

let warned = false;

/**
 * Warn once per process if we are sending from a mailbox that probably
 * cannot receive. Deliberately a warning and not a hard failure: a team can
 * legitimately run a real, monitored `noreply@`, and refusing to send would
 * turn a deliverability smell into an outage.
 */
function warnIfUnmonitored(from: string) {
  if (warned) return;
  const address = addressOf(from);
  if (!UNMONITORED.test(address)) return;
  warned = true;
  console.warn(
    `[mailer] CONTACT_FROM_EMAIL is "${address}". The enquirer's acknowledgement ` +
      `is sent from this address, and many mail clients reply to From rather ` +
      `than Reply-To. If this mailbox does not accept mail, those replies will ` +
      `bounce and you will never see them. Use a real, monitored mailbox.`,
  );
}

export type SendResult = { ok: true } | { ok: false; reason: string };

export async function send(
  config: MailConfig,
  message: MailMessage,
): Promise<SendResult> {
  warnIfUnmonitored(config.from);

  // A hung provider must not hold the request open indefinitely.
  const abort = AbortSignal.timeout(10_000);

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: config.from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        html: message.html,
        ...(message.replyTo ? { reply_to: [message.replyTo] } : {}),
      }),
      signal: abort,
      cache: "no-store",
    });

    if (!res.ok) {
      // Status only. The body can echo addresses back, and this string is
      // written to server logs.
      return { ok: false, reason: `provider responded ${res.status}` };
    }
    return { ok: true };
  } catch (error) {
    const reason =
      error instanceof Error && error.name === "TimeoutError"
        ? "provider timed out"
        : "provider unreachable";
    return { ok: false, reason };
  }
}
