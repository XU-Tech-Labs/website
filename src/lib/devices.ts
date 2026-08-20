/**
 * Device definitions for the work showcase.
 *
 * Every measurement is in the device's OWN pixels. The showcase computes a
 * single scale factor `k` from the space available and multiplies everything
 * — bezel, radius, stand, iframe — by it. That way one bit of maths drives
 * all four frames and nothing can drift out of proportion.
 *
 * `viewport` must match DEVICE_VIEWPORTS in scripts/capture.mjs, otherwise the
 * poster image and the live iframe would show different layouts.
 */

export type DeviceId = "desktop" | "laptop" | "tablet" | "mobile";

export type Device = {
  id: DeviceId;
  label: string;
  /** Real CSS viewport the site is rendered at. */
  viewport: { w: number; h: number };
  /** Bezel thickness around the screen, in device px. */
  bezel: { top: number; x: number; bottom: number };
  /** Outer and inner corner radius, in device px. */
  radius: { outer: number; inner: number };
  /** Monitor neck + foot, or laptop deck. Adds to the outer height. */
  stand?: { height: number; neckW?: number; footW: number; type: "neck" | "deck" };
  notch?: boolean;
  /** Emulate a touch device — changes UA and responsive behaviour. */
  touch: boolean;
  hint: string;
};

export const DEVICES: Device[] = [
  {
    id: "desktop",
    label: "Desktop",
    viewport: { w: 1440, h: 900 },
    bezel: { top: 16, x: 16, bottom: 46 },
    radius: { outer: 18, inner: 4 },
    stand: { height: 96, neckW: 120, footW: 420, type: "neck" },
    touch: false,
    hint: "1440 × 900",
  },
  {
    id: "laptop",
    label: "Laptop",
    viewport: { w: 1280, h: 800 },
    bezel: { top: 14, x: 14, bottom: 38 },
    radius: { outer: 16, inner: 3 },
    stand: { height: 26, footW: 1560, type: "deck" },
    touch: false,
    hint: "1280 × 800",
  },
  {
    id: "tablet",
    label: "Tablet",
    viewport: { w: 834, h: 1112 },
    bezel: { top: 30, x: 30, bottom: 30 },
    radius: { outer: 58, inner: 26 },
    touch: true,
    hint: "834 × 1112",
  },
  {
    id: "mobile",
    label: "Mobile",
    viewport: { w: 390, h: 844 },
    bezel: { top: 14, x: 14, bottom: 14 },
    radius: { outer: 62, inner: 48 },
    notch: true,
    touch: true,
    hint: "390 × 844",
  },
];

export const DEFAULT_DEVICE: DeviceId = "desktop";

/** Total outer size of the device in its own pixels, stand included. */
export function outerSize(d: Device) {
  return {
    w: Math.max(d.viewport.w + d.bezel.x * 2, d.stand?.footW ?? 0),
    h: d.viewport.h + d.bezel.top + d.bezel.bottom + (d.stand?.height ?? 0),
  };
}

export function posterFor(slug: string, device: DeviceId) {
  return `/work/${slug}-${device}.webp`;
}
