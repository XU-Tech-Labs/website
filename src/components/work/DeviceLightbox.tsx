"use client";

import { useEffect, useRef, useState } from "react";
import { DEVICES, type DeviceId } from "@/lib/devices";
import { lockScroll, unlockScroll } from "@/lib/lenis";
import { gsap, EASE, prefersReducedMotion } from "@/lib/gsap";
import {
  DeviceFrame,
  DeviceScreen,
  DeviceSwitcher,
  useFitScale,
} from "./DeviceFrame";

/**
 * Fullscreen preview.
 *
 * A native <dialog> rather than a hand-rolled overlay: the platform gives us
 * the top layer, focus trapping, inert background and Esc-to-close for free,
 * and gets all of them right in ways bespoke modals usually do not.
 *
 * Inside the dialog the embed is interactive immediately — that is the entire
 * reason someone opened it.
 */
export default function DeviceLightbox({
  open,
  onClose,
  slug,
  url,
  client,
  initialDevice,
}: {
  open: boolean;
  onClose: () => void;
  slug: string;
  url: string;
  client: string;
  initialDevice: DeviceId;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [deviceId, setDeviceId] = useState<DeviceId>(initialDevice);
  const device = DEVICES.find((d) => d.id === deviceId) ?? DEVICES[0];
  // Less padding than the card: in here the device should fill the space.
  const { ref: stageRef, scale } = useFitScale(device, 0.96);

  useEffect(() => setDeviceId(initialDevice), [initialDevice, open]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;

    if (open && !dlg.open) {
      dlg.showModal();
      lockScroll();
      if (!prefersReducedMotion()) {
        gsap.fromTo(
          dlg,
          { opacity: 0, scale: 0.96 },
          { opacity: 1, scale: 1, duration: 0.6, ease: EASE },
        );
      }
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  // Esc fires the dialog's own close event, so state syncs from here rather
  // than from a keydown listener that would have to duplicate the logic.
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const onClosed = () => {
      unlockScroll();
      onClose();
    };
    dlg.addEventListener("close", onClosed);
    return () => dlg.removeEventListener("close", onClosed);
  }, [onClose]);

  useEffect(() => () => unlockScroll(), []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${client} — fullscreen live preview`}
      className="device-dialog"
      // Clicking the backdrop closes. The dialog element itself is the
      // backdrop, so only a hit on the element (not its children) counts.
      onMouseDown={(e) => {
        if (e.target === dialogRef.current) dialogRef.current?.close();
      }}
    >
      <div className="flex h-full w-full flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4">
          <div className="flex min-w-0 items-baseline gap-4">
            <h2 className="type-h3 truncate text-ink">{client}</h2>
            <span className="type-label hidden sm:block">{device.hint}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <DeviceSwitcher
              devices={DEVICES}
              value={deviceId}
              onChange={setDeviceId}
              client={client}
              size="sm"
            />
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="type-label link-draw !text-[0.625rem] !text-signal"
            >
              Open in a new tab ↗
            </a>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line-strong text-ink transition-colors duration-500 hover:border-signal hover:text-signal"
            >
              <span className="sr-only">Close preview</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M3 3l10 10M13 3L3 13" />
              </svg>
            </button>
          </div>
        </header>

        {/* min-h-0 is load-bearing: without it this flex child refuses to
            shrink below the device's intrinsic height, so a tall phone grows
            the stage, pushes the footer out of the dialog, and feeds a larger
            height back into the scale calculation. */}
        <div
          ref={stageRef}
          className="relative grid min-h-0 flex-1 place-items-center overflow-hidden p-4"
        >
          {open && scale > 0 && (
            <DeviceFrame device={device} k={scale}>
              <DeviceScreen
                slug={slug}
                url={url}
                client={client}
                device={device}
                k={scale}
                mounted
                interactive
              />
            </DeviceFrame>
          )}
        </div>

        <footer className="border-t border-line px-5 py-3">
          <p className="type-label !text-[0.625rem]">
            Live site — scroll and click inside the screen · Esc to close
          </p>
        </footer>
      </div>
    </dialog>
  );
}
