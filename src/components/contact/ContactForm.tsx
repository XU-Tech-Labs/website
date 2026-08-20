"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, EASE, prefersReducedMotion } from "@/lib/gsap";
import { services, site } from "@/lib/site";
import { validateEnquiry, HONEYPOT_FIELD } from "@/lib/contact";
import { cn } from "@/lib/utils";
import { scrollIntoView } from "@/lib/lenis";

type Status = "idle" | "sending" | "sent" | "error";

const budgets = [
  "Under $5k",
  "$5k – $15k",
  "$15k – $40k",
  "$40k+",
  "Not sure yet",
];

/**
 * Enquiry form.
 *
 * Posts to /api/contact, which mails the enquiry from our own domain and
 * sends the visitor an acknowledgement. The route revalidates everything,
 * so the checks here exist to give fast, specific feedback — not to be
 * trusted.
 *
 * Two anti-spam measures need markup, so they live here: a honeypot input
 * that is hidden from people but not from bots, and the time the form has
 * been on screen. Neither asks a real customer to prove anything.
 *
 * The failure path is deliberately loud. The previous version faked success
 * after 700ms with no request at all, which silently lost every enquiry.
 */
export default function ContactForm() {
  const ref = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [interests, setInterests] = useState<string[]>([]);
  /**
   * When the form became available to fill in. See MIN_ELAPSED_MS.
   *
   * Stamped in an effect rather than as `useRef(Date.now())`: reading the
   * clock during render is impure, and on a double-rendered pass it would
   * record the wrong moment. 0 until mount, which reads as "a very long time"
   * and therefore never blocks a genuine submission.
   */
  const mountedAt = useRef(0);

  /** The success / failure panel, so it can be scrolled to when it appears. */
  const outcomeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mountedAt.current = Date.now();
  }, []);

  /*
    Submitting happens at the BOTTOM of a long form. Success replaces that
    form with a panel a fraction of its height, so the page collapses upward
    and the visitor is left staring at the empty space it used to occupy —
    confirmation entirely off screen on a phone. Pull it back into view.
  */
  useEffect(() => {
    if (status !== "sent" && status !== "error") return;
    const el = outcomeRef.current;
    if (el) scrollIntoView(el);
  }, [status]);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-field]",
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: EASE,
          stagger: 0.07,
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        },
      );
    }, el);

    return () => ctx.revert();
  }, []);

  /** Back to a clean form. Remounts the fields, so uncontrolled inputs clear. */
  function reset() {
    setInterests([]);
    setErrors({});
    setStatus("idle");
    mountedAt.current = Date.now();
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);

    const payload = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      company: String(data.get("company") ?? ""),
      budget: String(data.get("budget") ?? ""),
      message: String(data.get("message") ?? ""),
      interests,
    };

    // Same rules the server enforces, imported rather than duplicated.
    const check = validateEnquiry(payload);
    if (!check.ok) {
      setErrors(check.errors);
      // Move focus to the first problem so keyboard users are not stranded.
      const first = Object.keys(check.errors)[0];
      ref.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setErrors({});
    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...check.value,
          [HONEYPOT_FIELD]: String(data.get(HONEYPOT_FIELD) ?? ""),
          elapsedMs: Date.now() - mountedAt.current,
        }),
      });

      if (res.ok) {
        setStatus("sent");
        return;
      }

      // 422 carries per-field errors; put them back on the fields.
      if (res.status === 422) {
        const body = (await res.json().catch(() => null)) as {
          errors?: Record<string, string>;
        } | null;
        if (body?.errors) {
          setErrors(body.errors);
          setStatus("idle");
          return;
        }
      }

      setStatus("error");
    } catch {
      // Offline, blocked, or the request never left. Either way it did not
      // arrive, and saying otherwise would be the old bug again.
      setStatus("error");
    }
  };

  const sending = status === "sending";

  const field =
    "w-full border-b border-line bg-transparent py-4 text-ink outline-none transition-colors duration-500 placeholder:text-ink-faint focus:border-signal";

  if (status === "sent") {
    return (
      /*
        Sized to its content, never stretched. The panel sits in a grid whose
        other column is much taller, so `items-start` on the parent (see
        contact/page.tsx) is what keeps a three-line confirmation from
        occupying the height of the entire form.
      */
      <div ref={outcomeRef} className="glass rounded-lg p-8 md:p-9" role="status">
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-signal/40"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 text-signal"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path className="check-draw" d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>

          <div className="min-w-0">
            <p className="type-label mb-2 !text-signal">Enquiry sent</p>
            <p className="type-h3 text-ink">
              We will come back to you within one working day.
            </p>
            <p className="type-body mt-4 text-[0.95rem]">
              A copy is on its way to your inbox. If it is urgent, call{" "}
              <a href={`tel:${site.phone}`} className="link-draw text-ink">
                {site.phoneDisplay}
              </a>
              .
            </p>

            <button
              type="button"
              onClick={reset}
              className="type-label link-draw mt-6 !text-ink-dim transition-colors hover:!text-ink"
            >
              Send another enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={ref}
      onSubmit={onSubmit}
      noValidate
      aria-busy={sending}
      className={cn(
        "space-y-10 transition-opacity duration-500",
        // Dimmed and inert while in flight, so a second click cannot fire a
        // duplicate enquiry and the state is obvious at a glance rather than
        // only on the button.
        sending && "pointer-events-none opacity-60",
      )}
      style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
    >
      {/*
        Honeypot. Hidden from people three ways — off-screen, aria-hidden and
        out of the tab order — but a bot filling every input will complete it.
        `autoComplete="off"` stops a password manager from helpfully filling
        it in and getting a real visitor silently dropped.
      */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor={HONEYPOT_FIELD}>Leave this field empty</label>
        <input
          id={HONEYPOT_FIELD}
          name={HONEYPOT_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {status === "error" && (
        /*
          Deliberately ABOVE the fields and not a replacement for them: the
          visitor's text stays exactly where they left it, so retrying costs
          nothing. Saying so explicitly is the difference between "try again"
          and "did I just lose that?".
        */
        <div
          ref={outcomeRef}
          role="alert"
          className="rounded-lg border border-line-strong bg-surface-2 p-6 md:p-7"
        >
          <div className="flex items-start gap-4">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line-strong"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 text-ink"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M12 7.5v5.5M12 16.5v.01" />
              </svg>
            </span>

            <div className="min-w-0">
              <p className="type-label mb-2">Not sent</p>
              <p className="type-body text-[0.95rem]">
                Something went wrong on our side and your message did not
                reach us.{" "}
                <span className="text-ink">
                  Nothing you typed has been lost
                </span>{" "}
                — press Send enquiry to try again.
              </p>
              <p className="type-body mt-3 text-[0.95rem]">
                Or reach us directly at{" "}
                <a href={`mailto:${site.email}`} className="link-draw text-ink">
                  {site.email}
                </a>{" "}
                or{" "}
                <a href={`tel:${site.phone}`} className="link-draw text-ink">
                  {site.phoneDisplay}
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      )}

      <div data-field className="grid gap-10 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="type-label mb-2 block">
            Your name
          </label>
          <input
            id="name"
            name="name"
            className={field}
            placeholder="Jane Okafor"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
          />
          {errors.name && (
            <p id="name-error" className="mt-2 text-sm text-signal">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="type-label mb-2 block">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className={field}
            placeholder="jane@company.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {errors.email && (
            <p id="email-error" className="mt-2 text-sm text-signal">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div data-field>
        <label htmlFor="company" className="type-label mb-2 block">
          Company <span className="normal-case">(optional)</span>
        </label>
        <input
          id="company"
          name="company"
          className={field}
          placeholder="Company name"
        />
      </div>

      <fieldset data-field>
        <legend className="type-label mb-4">What do you need?</legend>
        <div className="flex flex-wrap gap-2.5">
          {services.map((s) => {
            const on = interests.includes(s.title);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  setInterests((prev) =>
                    on
                      ? prev.filter((x) => x !== s.title)
                      : [...prev, s.title],
                  )
                }
                className={cn(
                  "rounded-full border px-5 py-2.5 text-sm transition-all duration-500",
                  on
                    ? "border-signal bg-signal/10 text-ink"
                    : "border-line text-ink-dim hover:border-line-strong hover:text-ink",
                )}
                style={{
                  transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)",
                }}
              >
                {s.title}
              </button>
            );
          })}
        </div>
        <input type="hidden" name="interests" value={interests.join(", ")} />
      </fieldset>

      <fieldset data-field>
        <legend className="type-label mb-4">Budget</legend>
        <div className="flex flex-wrap gap-2.5">
          {budgets.map((b, i) => (
            <label
              key={b}
              className="cursor-pointer rounded-full border border-line px-5 py-2.5 text-sm text-ink-dim transition-all duration-500 has-[:checked]:border-signal has-[:checked]:bg-signal/10 has-[:checked]:text-ink hover:border-line-strong"
            >
              <input
                type="radio"
                name="budget"
                value={b}
                defaultChecked={i === budgets.length - 1}
                className="sr-only"
              />
              {b}
            </label>
          ))}
        </div>
      </fieldset>

      <div data-field>
        <label htmlFor="message" className="type-label mb-2 block">
          What are you building?
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          className={cn(field, "resize-none")}
          placeholder="What the business needs to change, and roughly when it needs to be live."
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "message-error" : undefined}
        />
        {errors.message && (
          <p id="message-error" className="mt-2 text-sm text-signal">
            {errors.message}
          </p>
        )}
      </div>

      <div data-field className="space-y-5">
        <div className="flex flex-wrap items-center gap-6">
          <button
            type="submit"
            disabled={sending}
            className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-signal px-8 py-4 text-sm font-medium text-canvas transition-colors duration-500 hover:bg-ink disabled:cursor-wait disabled:opacity-80"
            style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
          >
            {sending ? "Sending…" : "Send enquiry"}

            {sending ? (
              /* A ring that is actually turning: the single clearest signal
                 that work is in flight, and it cannot be mistaken for a
                 static icon the way the arrow could. */
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="spin h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <circle cx="8" cy="8" r="6" opacity="0.3" />
                <path d="M14 8a6 6 0 0 0-6-6" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="h-3 w-3 transition-transform duration-500 group-hover:translate-x-1"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M1 8h13M9 3l5 5-5 5" />
              </svg>
            )}
          </button>

          <p className="type-label">
            {sending ? "Delivering your enquiry…" : "Reply within one working day"}
          </p>
        </div>

        {/* Indeterminate by design — the provider's latency is unknown, so a
            percentage would be invented. Announced politely rather than
            assertively so it does not interrupt what a screen reader is
            already reading. */}
        {sending && (
          <div aria-live="polite">
            <span className="sr-only">Sending your enquiry, please wait.</span>
            <div className="sweep" aria-hidden="true" />
          </div>
        )}
      </div>
    </form>
  );
}
