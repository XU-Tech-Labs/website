"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/gsap";

/* ------------------------------------------------------------------
   The signature.

   A field of cold light lines seen through a moving glass body. The company
   sells transparency, so the hero is literally a lens: the grid behind it
   stays exactly what it is, but you can see it bend where the glass passes.

   Deliberately a raw fullscreen quad rather than react-three-fiber — one
   shader, one geometry, no reconciler, ~2kb of GPU work per frame.
   ------------------------------------------------------------------ */

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform vec2  uRes;
  uniform float uTime;
  uniform vec2  uMouse;      // normalised, aspect-corrected
  uniform float uEnter;      // 0 -> 1 page-load bloom
  uniform float uScroll;     // 0 -> 1 through the hero

  // Palette, pushed in from the active theme's CSS variables rather than
  // baked in — see readPalette() below. The shader has no idea which theme
  // it is drawing; it only knows a ground colour, an accent, a sheen, and
  // which way the light runs.
  uniform vec3  uBase;       // --c-canvas
  uniform vec3  uSignal;     // --c-signal
  uniform vec3  uSheen;      // --c-ink
  uniform float uStrength;   // overall field weight
  uniform float uPolarity;   // +1 when the accent brightens, -1 when it darkens

  // Cheap smooth value noise — used only for the slow drift of the field.
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  /* The glass body: a soft radial mass that displaces whatever is behind it.
     Returns signed "thickness" — 0 outside, 1 at the centre. */
  float lens(vec2 p, vec2 c, float r) {
    float d = length(p - c);
    return smoothstep(r, r * 0.12, d);
  }

  /* One set of parallel light lines at a given frequency and angle. */
  float lineField(vec2 p, float freq, float angle, float width) {
    float s = sin(angle), co = cos(angle);
    vec2 rot = vec2(p.x * co - p.y * s, p.x * s + p.y * co);
    float g = fract(rot.y * freq);
    // Distance to the nearest line centre, in line-space.
    float d = min(g, 1.0 - g);
    return smoothstep(width, 0.0, d);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / uRes.y;
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    // --- glass body follows the cursor with the field drifting beneath it ---
    vec2  c  = uMouse;
    float r  = 0.34 + 0.03 * sin(uTime * 0.4);
    float th = lens(p, c, r);

    // Refraction: push sample coords away from the lens centre, strongest at
    // the rim (where real glass bends most), nothing at dead centre.
    vec2  dir  = normalize(p - c + 1e-5);
    float rim  = th * (1.0 - th) * 4.0;
    vec2  refr = dir * rim * 0.085;

    // Slow ambient drift so the field is never perfectly static.
    float drift = noise(p * 1.6 + uTime * 0.045) * 0.03;
    vec2  q = p + refr + drift;

    // --- the field itself: two crossed sets of cold lines ---
    // Line count follows the viewport's aspect: a phone gets a sparser field,
    // otherwise the same frequency reads as noise at 390px.
    float freq = mix(12.0, 22.0, clamp((aspect - 0.55) / 1.25, 0.0, 1.0));

    float f1 = lineField(q, freq,         1.5708, 0.020);        // vertical
    float f2 = lineField(q, freq * 0.59,  0.0,    0.013) * 0.55; // horizontal

    // Chromatic split across the refracting rim — the tell that says "glass".
    // Kept just at the threshold of perception; any stronger and it stops
    // reading as refraction and starts reading as a broken display.
    float rShift = lineField(q + dir * rim * 0.006, freq, 1.5708, 0.020);
    float bShift = lineField(q - dir * rim * 0.006, freq, 1.5708, 0.020);

    float field = max(f1, f2);

    // Depth falloff: the field fades toward the edges of frame.
    float vig = smoothstep(1.05, 0.15, length(p));
    field *= vig;
    rShift *= vig;
    bShift *= vig;

    // Lines read brighter inside the glass, as if lit through it.
    float lit = 1.0 + th * 1.9;

    // Page-load bloom: the field resolves outward from the centre.
    float bloom = smoothstep(0.0, 1.0, uEnter);

    // How much field is showing at this pixel. The load bloom, the centre-out
    // reveal and the scroll fade fold into a single factor so that both
    // themes composite through exactly the same path — the old version
    // multiplied the final colour instead, which only works when the ground
    // is black.
    float amt = bloom
      * (1.0 - smoothstep(0.25, 1.0, length(p) * (1.35 - bloom * 0.35)))
      * (1.0 - uScroll * 0.85)
      * uStrength;

    // Mixed toward the palette, not added to it: on a near-white canvas the
    // field has to DARKEN to read as light passing through glass, and an
    // additive term can only ever brighten.
    vec3 col = uBase;
    col = mix(col, uSignal, clamp(field * 0.30 * lit * amt, 0.0, 1.0));

    // A cold sheen on the body of the glass itself.
    col = mix(col, uSignal, clamp(pow(th, 2.4) * 0.075 * amt, 0.0, 1.0));
    col = mix(col, uSheen,  clamp(pow(th, 7.0) * 0.045 * amt, 0.0, 1.0));

    // Chromatic split across the refracting rim — the tell that says "glass".
    // Signed, so it always pushes away from the ground colour.
    col += vec3(rShift * 0.055, 0.0, bShift * 0.075) * lit * amt * uPolarity;

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

/**
 * Parse a `#rgb` / `#rrggbb` custom property into raw 0–1 sRGB components.
 *
 * Deliberately not THREE.Color: that applies colour-space management, and
 * the shader's constants were authored as plain channel/255 values. Matching
 * that keeps the dark theme pixel-identical to what it rendered before.
 */
function hexToRgb(hex: string): [number, number, number] {
  let h = hex.trim().replace("#", "");
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = Number.parseInt(h, 16);
  if (h.length !== 6 || Number.isNaN(n)) return [0, 0, 0];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/**
 * The active theme's palette, read straight off the document.
 *
 * The CSS variables are the single source of truth for colour, so the canvas
 * asks them rather than keeping its own copy that could drift out of step
 * with globals.css.
 */
function readPalette() {
  const cs = getComputedStyle(document.documentElement);
  const v = (name: string) => hexToRgb(cs.getPropertyValue(name));
  const dark = document.documentElement.dataset.theme === "dark";
  return {
    base: v("--c-canvas"),
    signal: v("--c-signal"),
    sheen: v("--c-ink"),
    // Light mode needs a different weight, not just a dimmer one: ink on a
    // near-white ground carries much further than glow on black, but at 0.55
    // the field dropped below the threshold where it reads as deliberate.
    strength: dark ? 1 : 0.7,
    polarity: dark ? 1 : -1,
  };
}

export default function RefractionField({
  className = "",
}: {
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // Reduced motion gets the static gradient underlay instead of a live GPU
    // loop — the layout is identical, the movement is simply absent.
    if (prefersReducedMotion()) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return; // No WebGL — the CSS fallback behind this canvas stands in.
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(host.clientWidth, host.clientHeight);
    // The renderer stamps `data-engine="three.js rNNN"` on its own canvas.
    // We do not publish what the work is built with, and a version number
    // sitting in the DOM is both a disclosure and a free CVE lookup for
    // anyone scanning. Removed before the node is ever attached.
    renderer.domElement.removeAttribute("data-engine");
    host.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uRes: { value: new THREE.Vector2(host.clientWidth, host.clientHeight) },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0.05) },
      uEnter: { value: 0 },
      uScroll: { value: 0 },
      uBase: { value: new THREE.Vector3() },
      uSignal: { value: new THREE.Vector3() },
      uSheen: { value: new THREE.Vector3() },
      uStrength: { value: 1 },
      uPolarity: { value: 1 },
    };

    // Palette is pushed as uniforms, so a theme change is a few float writes
    // rather than a shader recompile or a teardown of the whole canvas.
    const syncPalette = () => {
      const p = readPalette();
      uniforms.uBase.value.fromArray(p.base);
      uniforms.uSignal.value.fromArray(p.signal);
      uniforms.uSheen.value.fromArray(p.sheen);
      uniforms.uStrength.value = p.strength;
      uniforms.uPolarity.value = p.polarity;
    };
    syncPalette();

    const themeObserver = new MutationObserver(syncPalette);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const material = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(quad);

    // Cursor is eased toward, never snapped — the glass has mass.
    const target = new THREE.Vector2(0, 0.05);
    const onPointer = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const aspect = r.width / r.height;
      target.set(
        ((e.clientX - r.left) / r.width - 0.5) * aspect,
        -((e.clientY - r.top) / r.height - 0.5),
      );
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const onResize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer.setSize(w, h);
      uniforms.uRes.value.set(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(host);

    // Stop the loop whenever the hero is off screen or the tab is hidden.
    let visible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0 },
    );
    io.observe(host);
    const onVisibility = () => {
      visible = !document.hidden && visible;
    };
    document.addEventListener("visibilitychange", onVisibility);

    const clock = new THREE.Timer();
    let frame = 0;

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (!visible) return;

      uniforms.uTime.value = clock.getElapsed();
      uniforms.uMouse.value.lerp(target, 0.045);
      uniforms.uEnter.value = Math.min(1, uniforms.uEnter.value + 0.012);

      const r = host.getBoundingClientRect();
      uniforms.uScroll.value = Math.min(
        1,
        Math.max(0, -r.top / Math.max(1, r.height)),
      );

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      themeObserver.disconnect();
      ro.disconnect();
      io.disconnect();
      quad.geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className={className} aria-hidden="true">
      {/* Static underlay: what you see with no WebGL and no motion. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 40%, var(--glow-soft), transparent 60%), linear-gradient(180deg, var(--color-canvas), var(--color-surface))",
        }}
      />
      <div ref={hostRef} className="absolute inset-0" />
    </div>
  );
}
