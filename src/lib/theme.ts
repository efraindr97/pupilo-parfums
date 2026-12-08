/**
 * Two-State Color Scheme Controller (`light dark` system vs literal `light` | `dark` override)
 *
 * Follows Modern Web Guidance (`dark-mode-toggle`):
 * - Uses `<meta name="color-scheme">` mapped to `:root { color-scheme }` in CSS.
 * - Toggling flips the currently *rendered* scheme.
 * - If the target matches the OS preference, removes `localStorage["color-scheme"]`
 *   and sets `<meta content="light dark">` so the site follows system changes again.
 * - If the target differs from the OS preference, stores the literal `"light"` or `"dark"`.
 * - NEVER retroactively removes a stored override when the OS preference changes.
 * - Syncs across tabs via `window`'s `storage` event.
 */

export type ResolvedColorScheme = "light" | "dark";
export type ColorSchemeMetaValue = "light dark" | ResolvedColorScheme;

const STORAGE_KEY = "color-scheme";
const DARK_MEDIA_QUERY = "(prefers-color-scheme: dark)";

function isResolvedScheme(value: string | null): value is ResolvedColorScheme {
  return value === "light" || value === "dark";
}

export function getSystemColorScheme(): ResolvedColorScheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "dark";
  }
  return window.matchMedia(DARK_MEDIA_QUERY).matches ? "dark" : "light";
}

export function getStoredColorScheme(): ResolvedColorScheme | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isResolvedScheme(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function getResolvedColorScheme(): ResolvedColorScheme {
  return getStoredColorScheme() ?? getSystemColorScheme();
}

export function applyColorSchemeMeta(value: ColorSchemeMetaValue): void {
  if (typeof document === "undefined") return;
  let meta = document.head.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "color-scheme";
    document.head.append(meta);
  }
  meta.content = value;
}

export function syncColorSchemeFromStorage(): ResolvedColorScheme {
  const stored = getStoredColorScheme();
  applyColorSchemeMeta(stored ?? "light dark");
  return stored ?? getSystemColorScheme();
}

/**
 * Flips the currently rendered color scheme to its opposite.
 * Returns the newly rendered scheme (`"light"` or `"dark"`).
 */
export function toggleColorScheme(): ResolvedColorScheme {
  const currentRendered = getResolvedColorScheme();
  const target: ResolvedColorScheme = currentRendered === "dark" ? "light" : "dark";
  const systemPreference = getSystemColorScheme();

  if (target === systemPreference) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage blocked; still apply to current page.
    }
    applyColorSchemeMeta("light dark");
  } else {
    try {
      window.localStorage.setItem(STORAGE_KEY, target);
    } catch {
      // Storage blocked; still apply to current page.
    }
    applyColorSchemeMeta(target);
  }

  return target;
}

/**
 * Keeps `<meta name="color-scheme">` synchronized across browser tabs via the
 * `storage` event and notifies optional listeners when the rendered scheme changes.
 * Never clears a user's stored override when the OS preference changes.
 */
export function subscribeColorScheme(
  onChange?: (scheme: ResolvedColorScheme) => void,
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    const resolved = syncColorSchemeFromStorage();
    onChange?.(resolved);
  };

  const mediaQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia(DARK_MEDIA_QUERY)
      : null;

  const handleMediaChange = () => {
    // Do NOT delete stored overrides here; only report updated rendered scheme.
    onChange?.(getResolvedColorScheme());
  };

  window.addEventListener("storage", handleStorage);
  mediaQuery?.addEventListener("change", handleMediaChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    mediaQuery?.removeEventListener("change", handleMediaChange);
  };
}
