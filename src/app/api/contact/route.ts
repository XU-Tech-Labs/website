import { NextResponse } from "next/server";
import {
  validateEnquiry,
  headerSafe,
  LIMITS,
  HONEYPOT_FIELD,
  MIN_ELAPSED_MS,
  type Enquiry,
} from "@/lib/contact";
import { readMailConfig, send } from "@/lib/mailer";
import { site, studio } from "@/lib/site";

/**
 * Contact enquiries.
 *
 * Everything a bot would have to get past, in order:
 *   1. body size cap, enforced before parsing
 *   2. honeypot field that must arrive empty
 *   3. a minimum time-on-page, because scripts submit instantly
 *   4. a per-IP rate limit
 *   5. full server-side revalidation — the form's checks are a courtesy,
 *      not a control, since anyone can POST straight at this URL
 *
 * No CAPTCHA. The four checks above stop essentially all drive-by spam
 * without a third-party script, a privacy cost, or a puzzle for real
 * customers to solve.
 *
 * Nothing is stored. The enquiry becomes an email and is forgotten, which
 * keeps this endpoint out of scope for data-retention questions entirely.
 */

export const runtime = "nodejs";
/** Never cached, never prerendered — it exists only to accept POSTs. */
export const dynamic = "force-dynamic";

/* ------------------------------------------------------------------
   Rate limiting

   In-memory, so it is per server instance and resets on cold start.
   That is a real limitation and deliberately accepted: it costs nothing,
   needs no external store, and blunts the naive floods that make up
   almost all of what a contact form actually sees. If this ever needs to
   be authoritative, move it to the host's WAF or a shared store — do not
   try to make this Map durable.
   ------------------------------------------------------------------ */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);

  // Opportunistic sweep so the Map cannot grow without bound.
  if (hits.size > 5_000) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
  }
  return recent.length > MAX_PER_WINDOW;
}

function clientKey(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

/* ------------------------------------------------------------------
   Message bodies
   ------------------------------------------------------------------ */

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    c === "&"
      ? "&amp;"
      : c === "<"
        ? "&lt;"
        : c === ">"
          ? "&gt;"
          : c === '"'
            ? "&quot;"
            : "&#39;",
  );

function notification(e: Enquiry) {
  const rows: [string, string][] = [
    ["Name", e.name],
    ["Email", e.email],
    ["Company", e.company || "—"],
    ["Interested in", e.interests.length ? e.interests.join(", ") : "—"],
    ["Budget", e.budget || "—"],
  ];

  const text = [
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    "Message:",
    e.message,
  ].join("\n");

  const html = `
    <div style="font-family:ui-sans-serif,system-ui,sans-serif;color:#0a0f16;line-height:1.6">
      <h2 style="margin:0 0 16px;font-size:18px">New enquiry — ${site.name}</h2>
      <table cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-bottom:20px">
        ${rows
          .map(
            ([k, v]) =>
              `<tr>
                 <td style="padding:4px 16px 4px 0;color:#56677e;font-size:13px">${k}</td>
                 <td style="padding:4px 0;font-size:14px">${escapeHtml(v)}</td>
               </tr>`,
          )
          .join("")}
      </table>
      <div style="padding:16px;background:#f4f7fb;border-radius:8px;white-space:pre-wrap;font-size:14px">${escapeHtml(
        e.message,
      )}</div>
    </div>`;

  return { text, html };
}

function autoReply(e: Enquiry) {
  const text = [
    `Hi ${e.name},`,
    "",
    `Thanks for getting in touch with ${site.name} — your enquiry has reached us and we will come back to you within one working day.`,
    "",
    "You can reply straight to this email; it comes to us directly.",
    "",
    "For reference, here is what you sent:",
    "",
    e.message,
    "",
    `If it is urgent, call ${site.phoneDisplay}.`,
    "",
    `— ${studio.name}, a brand of ${site.name}`,
    site.url,
  ].join("\n");

  const html = `
    <div style="font-family:ui-sans-serif,system-ui,sans-serif;color:#0a0f16;line-height:1.6;max-width:560px">
      <p>Hi ${escapeHtml(e.name)},</p>
      <p>Thanks for getting in touch with <strong>${site.name}</strong> — your enquiry has reached us and we will come back to you within one working day.</p>
      <p>You can reply straight to this email; it comes to us directly.</p>
      <p style="color:#56677e;font-size:13px;margin-bottom:6px">For reference, here is what you sent:</p>
      <div style="padding:16px;background:#f4f7fb;border-radius:8px;white-space:pre-wrap;font-size:14px">${escapeHtml(
        e.message,
      )}</div>
      <p>If it is urgent, call <a href="tel:${site.phone}" style="color:#2b62a8">${site.phoneDisplay}</a>.</p>
      <p style="color:#56677e;font-size:13px">— ${studio.name}, a brand of ${site.name}<br><a href="${site.url}" style="color:#2b62a8">${site.url}</a></p>
    </div>`;

  return { text, html };
}

/* ------------------------------------------------------------------
   Handler
   ------------------------------------------------------------------ */

export async function POST(req: Request) {
  // 1. Size cap, before anything is parsed.
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > LIMITS.bodyBytes) {
    return NextResponse.json({ error: "Payload too large." }, { status: 413 });
  }

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > LIMITS.bodyBytes) {
      return NextResponse.json({ error: "Payload too large." }, { status: 413 });
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Malformed request." }, { status: 400 });
  }

  // 2 + 3. Honeypot and time-on-page.
  //
  // Both answer 200 with a normal-looking success. Telling a bot precisely
  // which check caught it is free tuning information; a human can never
  // trip either, because the field is hidden and nobody writes a paragraph
  // in under two and a half seconds.
  const trap = body[HONEYPOT_FIELD];
  const elapsed = Number(body.elapsedMs ?? 0);
  if ((typeof trap === "string" && trap.length > 0) || elapsed < MIN_ELAPSED_MS) {
    return NextResponse.json({ ok: true });
  }

  // 4. Rate limit.
  if (rateLimited(clientKey(req))) {
    return NextResponse.json(
      { error: "Too many enquiries from this connection. Try again shortly." },
      { status: 429, headers: { "Retry-After": "600" } },
    );
  }

  // 5. Revalidate everything.
  const result = validateEnquiry(body);
  if (!result.ok) {
    return NextResponse.json({ errors: result.errors }, { status: 422 });
  }
  const enquiry = result.value;

  const config = readMailConfig();
  if (!config) {
    // Misconfigured deployment. Report it honestly rather than dropping the
    // enquiry behind a success screen.
    console.error(
      "[contact] MAIL_API_KEY / CONTACT_FROM_EMAIL / CONTACT_TO_EMAIL missing — enquiry NOT delivered",
    );
    return NextResponse.json(
      { error: "Email is not configured on this deployment." },
      { status: 503 },
    );
  }

  const subject = headerSafe(
    `New enquiry — ${enquiry.name}${enquiry.company ? ` (${enquiry.company})` : ""}`,
  );
  const notify = notification(enquiry);

  const sent = await send(config, {
    to: config.to,
    subject,
    text: notify.text,
    html: notify.html,
    // Replying in the mail client goes straight back to the enquirer.
    replyTo: headerSafe(enquiry.email),
  });

  if (!sent.ok) {
    // Log the reason, never the enquiry itself.
    console.error(`[contact] delivery failed: ${sent.reason}`);
    return NextResponse.json(
      { error: "We could not send that just now." },
      { status: 502 },
    );
  }

  // The acknowledgement is a courtesy. If it fails the enquiry is already
  // delivered, so the visitor must still see success.
  const ack = autoReply(enquiry);
  const acked = await send(config, {
    to: enquiry.email,
    subject: `We received your enquiry — ${site.name}`,
    text: ack.text,
    html: ack.html,
    // The PUBLIC alias, not CONTACT_TO_EMAIL. This message goes to an
    // outsider, so it must not carry the personal mailbox that enquiries are
    // actually delivered to — both reach the same inbox anyway.
    replyTo: site.email,
  });
  if (!acked.ok) {
    console.warn(`[contact] auto-reply not sent: ${acked.reason}`);
  }

  return NextResponse.json({ ok: true });
}

/** Anything that is not a POST has no business here. */
export function GET() {
  return NextResponse.json({ error: "Method not allowed." }, { status: 405 });
}
