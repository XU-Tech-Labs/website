"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { outerSize, posterFor, type Device } from "@/lib/devices";
import { cn } from "@/lib/utils";

/**
 * Shared device chassis + screen.
 *
 * Both the inline card and the fullscreen lightbox render the same hardware —
 * only the stage size differs, so the frame takes a scale factor and draws
 * everything (bezel, radius, stand, iframe) from the device's own pixels.
 */

/** Measures a stage element and returns the scale that fits `device` inside. */
export function useFitScale(device: Device, padding = 0.9) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const outer = outerSize(device);

  const fit = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    if (!width || !height) return;
    setScale(Math.min(width / outer.w, height / outer.h) * padding);
  }, [outer.w, outer.h, padding]);

  useEffect(() => {
    fit();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit]);

  return { ref, scale, outer };
}

export function DeviceScreen({
  slug,
  url,
  client,
  device,
  k,
  /** Mount the live embed at all. */
  mounted,
  /** Let the pointer reach the embedded site. */
  interactive,
  onLoad,
}: {
  slug: string;
  url: string;
  client: string;
  device: Device;
  k: number;
  mounted: boolean;
  interactive: boolean;
  onLoad?: () => void;
}) {
  const px = (n: number) => `${n * k}px`;

  return (
    <div
      className="absolute overflow-hidden transition-all duration-700"
      style={{
        background: "var(--device-screen)",
        top: px(device.bezel.top),
        left: px(device.bezel.x),
        width: px(device.viewport.w),
        height: px(device.viewport.h),
        borderRadius: px(device.radius.inner),
        transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)",
      }}
    >
      {/* Always rendered and never hidden — the opaque iframe simply covers
          it. See DeviceShowcase history: toggling this off on iframe load
          produced blank screens whenever the embed unmounted. */}
      <Image
        src={posterFor(slug, device.id)}
        alt={`${client} shown on ${device.label.toLowerCase()}`}
        width={device.viewport.w}
        height={device.viewport.h}
        // Never priority: every device poster sits well below the fold on both
        // pages, so preloading one only competes with the real LCP element
        // (the hero type) for bandwidth.
        loading="lazy"
        sizes="(max-width: 768px) 90vw, 70vw"
        className="absolute inset-0 h-full w-full object-cover object-top"
      />

      {mounted && (
        <iframe
          key={device.id}
          src={url}
          title={`${client} live preview — ${device.label}`}
          loading="lazy"
          onLoad={onLoad}
          sandbox="allow-scripts allow-same-origin allow-forms"
          className={cn(
            "absolute left-0 top-0 origin-top-left border-0",
            interactive ? "pointer-events-auto" : "pointer-events-none",
          )}
          style={{
            width: device.viewport.w,
            height: device.viewport.h,
            transform: `scale(${k})`,
          }}
        />
      )}

      {/* Screen glass. Removed while interacting so it never sits between the
          cursor and what it is pointing at. */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 transition-opacity duration-700",
          interactive ? "opacity-0" : "opacity-100",
        )}
        style={{
          background:
            "linear-gradient(114deg, rgba(232,238,246,0.07) 0%, transparent 38%, transparent 62%, rgba(140,184,232,0.05) 100%)",
        }}
      />
    </div>
  );
}

export function DeviceFrame({
  device,
  k,
  children,
}: {
  device: Device;
  k: number;
  children: React.ReactNode;
}) {
  const px = (n: number) => `${n * k}px`;
  const outer = outerSize(device);

  return (
    <div
      className="relative transition-all duration-700"
      style={{
        width: px(outer.w),
        height: px(outer.h),
        transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)",
      }}
    >
      {device.stand?.type === "neck" && (
        <>
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-1/2 -translate-x-1/2"
            style={{
              width: px(device.stand.neckW ?? 100),
              height: px(device.stand.height),
              background:
                "linear-gradient(90deg, #131a24, #2a3646 42%, #131a24)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full"
            style={{
              width: px(device.stand.footW),
              height: px(16),
              background: "linear-gradient(180deg, #2a3646, #10161f)",
              boxShadow: "0 18px 40px -14px rgba(0,0,0,0.9)",
            }}
          />
        </>
      )}
      {device.stand?.type === "deck" && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 -translate-x-1/2"
          style={{
            width: px(device.stand.footW),
            height: px(device.stand.height),
            borderRadius: `0 0 ${px(16)} ${px(16)}`,
            background:
              "linear-gradient(180deg, #2a3646 0%, #1b2431 60%, #0f151e 100%)",
            boxShadow:
              "inset 0 1px 0 rgba(200,222,245,0.34), 0 22px 44px -16px rgba(0,0,0,0.9)",
          }}
        />
      )}

      <div
        className="absolute left-1/2 top-0 -translate-x-1/2 transition-all duration-700"
        style={{
          width: px(device.viewport.w + device.bezel.x * 2),
          height: px(
            device.viewport.h + device.bezel.top + device.bezel.bottom,
          ),
          borderRadius: px(device.radius.outer),
          background:
            "linear-gradient(168deg, #2a3646 0%, #1a2331 46%, #0e141d 100%)",
          border: "1px solid rgba(167,182,201,0.30)",
          boxShadow: [
            "0 50px 100px -34px rgba(0,0,0,0.9)",
            "0 0 0 1px rgba(5,7,10,0.6)",
            "inset 0 1px 0 rgba(200,222,245,0.30)",
            "inset 0 -1px 0 rgba(5,7,10,0.7)",
          ].join(", "),
          transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        {device.notch && (
          <div
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2 rounded-full"
            style={{
              top: px(5),
              width: px(112),
              height: px(7),
              background: "var(--device-screen)",
            }}
          />
        )}
        {children}
      </div>
    </div>
  );
}

export function DeviceSwitcher({
  devices,
  value,
  onChange,
  client,
  size = "md",
}: {
  devices: Device[];
  value: string;
  onChange: (id: Device["id"]) => void;
  client: string;
  size?: "sm" | "md";
}) {
  return (
    <div
      role="group"
      aria-label={`Preview ${client} on a device`}
      className="flex flex-wrap gap-1 rounded-full border border-line bg-surface-2/70 p-1 backdrop-blur-md"
    >
      {devices.map((d) => {
        const on = d.id === value;
        return (
          <button
            key={d.id}
            type="button"
            onClick={() => onChange(d.id)}
            aria-pressed={on}
            title={`${d.label} — ${d.hint}`}
            className={cn(
              "rounded-full font-medium transition-colors duration-500",
              size === "sm" ? "px-3.5 py-1.5 text-xs" : "px-4 py-2 text-xs",
              on ? "bg-signal text-canvas" : "text-ink-dim hover:text-ink",
            )}
            style={{ transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)" }}
          >
            {d.label}
          </button>
        );
      })}
    </div>
  );
}
