/**
 * Theme state.
 *
 * Light is the default and the server-rendered state: `<html data-theme="light">`
 * ships in the HTML, so a visitor with no stored preference — or with
 * JavaScript disabled — gets a correct, fully styled light page rather than a
 * flash of the wrong palette.
 *
 * Deliberately NOT wired to `prefers-color-scheme`. Light is the brand's
 * default presentation; dark is an opt-in the visitor makes and we remember.
 * The palettes themselves live in `app/globals.css`.
 */

export type Theme = "light" | "dark";

export const THEMES = ["light", "dark"] as const;

export const DEFAULT_THEME: Theme = "light";

/** Namespaced so it cannot collide with anything else on the origin. */
export const THEME_STORAGE_KEY = "xtl-theme";

/** Meta `theme-color` per palette — keep in sync with `--c-canvas`. */
export const THEME_COLOR: Record<Theme, string> = {
  light: "#f4f7fb",
  dark: "#05070a",
};

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

/**
 * Runs in <head>, before first paint, to avoid a flash of the wrong theme.
 *
 * Kept to one line and dependency-free on purpose: it executes render-blocking
 * on every page load, so it must stay trivially cheap. The try/catch covers
 * Safari private mode, where reading localStorage throws — falling through
 * leaves the server-rendered light theme in place, which is the correct
 * default anyway.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="dark"||t==="light"){document.documentElement.dataset.theme=t}}catch(e){}})();`;

/**
 * Apply a theme to the document and persist it.
 *
 * `data-theme-ready` is set first and never removed: it gates the colour
 * cross-fade in globals.css so that the initial paint is instant and only
 * subsequent, user-initiated swaps animate.
 */
export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.themeReady = "";
  root.dataset.theme = theme;

  // Browser UI chrome (Android address bar, iOS status bar) follows the page.
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => {
      meta.content = THEME_COLOR[theme];
    });

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage unavailable (private mode, blocked cookies). The theme still
    // applies for this page view; it simply will not survive a reload.
  }
}

/** The theme currently on the document, for initialising client state. */
export function readTheme(): Theme {
  const value = document.documentElement.dataset.theme;
  return isTheme(value) ? value : DEFAULT_THEME;
}
