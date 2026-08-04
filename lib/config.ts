// App-wide constants. Tweak these to re-brand or re-locate the directory.

export const APP_NAME = "Imara Local Street";
export const APP_TAGLINE = "Your neighborhood, one message away.";

/** Currency label prepended to all prices. Change to "$", "R", "₦", etc. */
export const CURRENCY = "KSh";

/** Admin gate password. For a real deployment move this to an env var (see README). */
export const ADMIN_PASSWORD =
  process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "imara2026";

/** localStorage key under which the (possibly edited) business list is persisted. */
export const STORAGE_KEY = "imara.businesses.v1";
