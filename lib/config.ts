// App-wide constants. Tweak these to re-brand or re-locate the directory.

export const APP_NAME = "Imara Local Street";
export const APP_TAGLINE = "Your neighborhood market, delivered.";

/* ------------------------------ Support desk ------------------------------ */

/**
 * Customer support / help line. Customers reach this if an order fails or they
 * need help — they quote their order number (see makeOrderRef) so the platform
 * can look the transaction up. Override per-deployment via env.
 */
export const SUPPORT_WHATSAPP =
  process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "254712000111";

/** Human-readable phone for a tel: link (kept separate so it can be formatted). */
export const SUPPORT_PHONE =
  process.env.NEXT_PUBLIC_SUPPORT_PHONE || "+254 712 000 111";

/** When the support desk is staffed — shown next to the contact options. */
export const SUPPORT_HOURS =
  process.env.NEXT_PUBLIC_SUPPORT_HOURS || "Every day, 8am – 8pm";

/** Currency label prepended to all prices. Change to "$", "R", "₦", etc. */
export const CURRENCY = "KSh";

/** Admin gate password. For a real deployment move this to an env var (see README). */
export const ADMIN_PASSWORD =
  process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "imara2026";

/**
 * Rider gate password. Riders sign into /rider to mark deliveries done and
 * complete orders. Admins can also use their own password there. Move to an env
 * var for a real deployment.
 */
export const RIDER_PASSWORD =
  process.env.NEXT_PUBLIC_RIDER_PASSWORD || "rider2026";

/** localStorage key under which the (possibly edited) business list is persisted. */
export const STORAGE_KEY = "imara.businesses.v1";

/** localStorage key for the cross-vendor shopping cart. */
export const CART_STORAGE_KEY = "imara.cart.v1";

/** localStorage key for bookmarked / favourite business ids. */
export const FAVOURITES_STORAGE_KEY = "imara.favourites.v1";

/** localStorage key for in-platform customer↔vendor chat threads. */
export const CHAT_STORAGE_KEY = "imara.chat.v1";

/* -------------------------- Marketplace economics ------------------------- */

/**
 * Flat platform / convenience fee, in CURRENCY units, added ONCE per checkout
 * (regardless of how many vendors are in the cart). This is the platform's cut
 * for running the directory + coordinating logistics.
 */
export const PLATFORM_FEE = 30;

/**
 * Flat delivery fee, in CURRENCY units, charged per vendor whose orders the
 * platform's boda rider fulfils — i.e. vendors with `hasOwnDelivery === false`.
 * Vendors who run their own delivery are charged 0 (they arrange it themselves).
 */
export const PLATFORM_DELIVERY_FEE = 100;

/**
 * WhatsApp number (full international format, digits only) of the platform
 * logistics / boda rider who handles pickups & drop-offs for vendors without
 * their own delivery. Override per-deployment via env (see README).
 */
export const LOGISTICS_WHATSAPP =
  process.env.NEXT_PUBLIC_LOGISTICS_WHATSAPP || "254712000000";

/** localStorage key for placed-order records (transaction code + metadata). */
export const ORDERS_STORAGE_KEY = "imara.orders.v1";

/* ----------------------------- M-Pesa payment ----------------------------- */

/**
 * Payments run through a single platform M-Pesa account (the platform collects
 * once, then settles each vendor) — this is why the customer pays one total for
 * a multi-vendor cart and enters one confirmation code. "Manual-to-automated":
 * today the customer pays on their phone and types the code back in; swapping to
 * STK-push / Daraja API later only touches this config + lib/mpesa.ts.
 *
 * Set to "pochi" for M-Pesa Pochi la Biashara (Send Money to a business phone),
 * "till" for a Buy Goods Till Number, or "paybill" for a Paybill (which also
 * needs an account reference). Override everything per-deployment via env.
 */
export const MPESA_PAYMENT_TYPE: "pochi" | "till" | "paybill" =
  process.env.NEXT_PUBLIC_MPESA_TYPE === "paybill"
    ? "paybill"
    : process.env.NEXT_PUBLIC_MPESA_TYPE === "till"
    ? "till"
    : "pochi";

/** Business name shown on the payment screen (who the customer is paying). */
export const MPESA_BUSINESS_NAME =
  process.env.NEXT_PUBLIC_MPESA_BUSINESS_NAME || APP_NAME;

/**
 * Pochi la Biashara phone number (used when MPESA_PAYMENT_TYPE === "pochi").
 * Customers choose "Send Money" and send to this number.
 */
export const MPESA_POCHI_NUMBER =
  process.env.NEXT_PUBLIC_MPESA_POCHI || "0742601290";

/** Buy Goods Till Number (used when MPESA_PAYMENT_TYPE === "till"). */
export const MPESA_TILL_NUMBER =
  process.env.NEXT_PUBLIC_MPESA_TILL || "5085099";

/** Paybill business number (used when MPESA_PAYMENT_TYPE === "paybill"). */
export const MPESA_PAYBILL_NUMBER =
  process.env.NEXT_PUBLIC_MPESA_PAYBILL || "247247";

/** Account reference the customer enters for a Paybill payment. */
export const MPESA_ACCOUNT_REF =
  process.env.NEXT_PUBLIC_MPESA_ACCOUNT || "IMARA";
