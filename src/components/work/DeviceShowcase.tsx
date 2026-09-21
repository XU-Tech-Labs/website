"use client";

import { useEffect, useRef, useState } from "react";
import { DEVICES, DEFAULT_DEVICE, type DeviceId } from "@/lib/devices";
import {
  DeviceFrame,
  DeviceScreen,
  DeviceSwitcher,
  useFitScale,
} from "./DeviceFrame";
import DeviceLightbox from "./DeviceLightbox";

/**
 * A client site running inside a device the visitor picks.
 *
 * The iframe is sized to the device's TRUE viewport (390px for mobile, 1440
 * for desktop) then scaled to fit, so the client's own media queries fire at
 * the real breakpoints — what you see is the actual responsive layout.
 *
 * In the card the embed is a preview: live, but not clickable, so a scroll
 * gesture can never be swallowed. Pressing "Expand" opens the fullscreen
 * lightbox, which is where interaction actually happens.
 */
export default function DeviceShowcase({
  slug,
  url,
  client,
  embeddable = true,
}: {
  slug: string;
  url: string;
  client: string;
  /**
   * False when the client's server refuses to be framed. A refused iframe is
   * not blank — it is OPAQUE, so it paints over the poster behind it and the
   * device reads as a dead black screen. When this is false no iframe is
   * created at all, and the captured posters carry the showcase instead:
   * the device switcher still works, so the responsive design is still
   * demonstrated, just statically.
   */
  embeddable?: boolean;
}) {
  const [deviceId, setDeviceId] = useState<DeviceId>(DEFAULT_DEVICE);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const device = DEVICES.find((d) => d.id === deviceId) ?? DEVICES[0];
  const { ref: stageRef, scale } = useFitScale(device, 0.9);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Mount the live embed only around the viewport.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), {
      rootMargin: "300px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [stageRef]);

  useEffect(() => setLoaded(false), [deviceId]);
  useEffect(() => {
    if (!near) setLoaded(false);
  }, [near]);

  // While the lightbox is open the card's own embed is redundant — drop it so
  // only one copy of the client site is ever live. Never mounted at all when
  // the site refuses framing.
  const mounted = embeddable && near && !expanded;

  return (
    <div className="w-full">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <DeviceSwitcher
          devices={DEVICES}
          value={deviceId}
          onChange={setDeviceId}
          client={client}
        />

        <div className="flex items-center gap-4">
          <span className="type-label !text-[0.625rem]">{device.hint}</span>
          <button
            ref={triggerRef}
            type="button"
            hidden={!embeddable}
            onClick={() => setExpanded(true)}
            className="group flex items-center gap-2.5 rounded-full border border-line px-4 py-2 text-xs font-medium text-ink-dim transition-colors duration-500 hover:border-signal hover:text-ink"
          >
            Expand
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="h-3 w-3 transition-transform duration-500 group-hover:scale-110"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M6 2H2v4M10 14h4v-4M14 6V2h-4M2 10v4h4" />
            </svg>
            <span className="sr-only">
              {client} fullscreen live preview
            </span>
          </button>
        </div>
      </div>

      {/* The stage doubles as the expand trigger: clicking a preview to see it
          bigger is the behaviour people already expect from an image.
          The trigger is an overlay rather than a wrapper — an <iframe> is
          interactive content and is not valid inside a <button>. */}
      <div className="group relative">
        <div
          ref={stageRef}
          className="relative grid h-[clamp(340px,50vw,660px)] w-full place-items-center overflow-hidden rounded-lg border border-line bg-surface transition-colors duration-700 group-hover:border-line-strong"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(70% 55% at 50% 22%, var(--glow-soft), transparent 70%)",
            }}
          />

          {scale > 0 && (
            <DeviceFrame device={device} k={scale}>
              <DeviceScreen
                slug={slug}
                url={url}
                client={client}
                device={device}
                k={scale}
                mounted={mounted}
                interactive={false}
                onLoad={() => setLoaded(true)}
              />
            </DeviceFrame>
          )}

          <span className="pointer-events-none absolute bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full border border-line-strong bg-canvas/80 px-4 py-2 opacity-0 backdrop-blur-md transition-opacity duration-500 group-hover:opacity-100">
            <span className="type-label !text-[0.625rem] !text-ink">
              {embeddable ? "Click to open fullscreen" : "Click to open the site"}
            </span>
          </span>
        </div>

        {/* Live: opens the fullscreen embed. Not embeddable: there is nothing
            to expand, so the stage becomes a plain link to the real thing
            rather than a control that opens an empty frame. */}
        {embeddable ? (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="absolute inset-0 z-10 cursor-zoom-in rounded-lg"
          >
            <span className="sr-only">
              Open {client} fullscreen live preview
            </span>
          </button>
        ) : (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 z-10 rounded-lg"
          >
            <span className="sr-only">
              Open the live {client} site in a new tab
            </span>
          </a>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p className="type-label !text-[0.625rem]">
          {!embeddable
            ? `Captured at ${device.hint} — this site does not allow embedding`
            : loaded
              ? "Live site, running in-frame"
              : "Loading live site…"}
        </p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="link-draw type-label !text-[0.625rem] !text-signal"
        >
          Open {client} in a new tab ↗
        </a>
      </div>

      {embeddable && (
      <DeviceLightbox
        open={expanded}
        onClose={() => {
          setExpanded(false);
          // preventScroll matters: a plain focus() scrolls the trigger into
          // view, which yanked the page ~500px on close.
          triggerRef.current?.focus({ preventScroll: true });
        }}
        slug={slug}
        url={url}
        client={client}
        initialDevice={deviceId}
      />
      )}
    </div>
  );
}
