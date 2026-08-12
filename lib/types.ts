// Shared domain types for Imara-Local-Street.

/** User role for authorization */
export type UserRole = "CUSTOMER" | "VENDOR" | "RIDER" | "ADMIN";

/** Payment verification status for Pochi manual-verify flow */
export type PaymentStatus = "PENDING_VERIFICATION" | "VERIFIED" | "REJECTED";

/** Fixed set of directory categories. `All` is a UI-only filter, never stored on a business. */
export const CATEGORIES = [
  "Food & Groceries",
  "Restaurants",
  "Fashion & Clothing",
  "Household Essentials",
  "Health",
  "Beauty & Salons",
  "Services",
] as const;

export type Category = (typeof CATEGORIES)[number];

/**
 * Distinguishes an informal micro-service provider (Mama Mboga, Mama Fua, a
 * boda rider, a knife-sharpener) from a standard retail shop. Micro-merchants
 * always list for free and get a lighter-weight, more welcoming presentation.
 */
export type MerchantType = "shop" | "micro";

/** A single sellable item on a business menu. Price is in the app's currency (see CURRENCY). */
export interface Product {
  id: string;
  name: string;
  price: number;
  /** Optional unit label shown next to the price, e.g. "per kg", "20L". */
  unit?: string;
  /**
   * Optional photo of the goods (any URL — local `/img/...` or remote). When
   * absent the UI shows a neutral placeholder, so this is always optional.
   */
  imageUrl?: string;
}

/** Weekly operating hours in 24h "HH:MM" format. A closed day is represented by `null`. */
export interface DayHours {
  open: string;
  close: string;
}

/** Keyed by day index 0 (Sunday) .. 6 (Saturday). `null` means closed all day. */
export type OperatingHours = (DayHours | null)[];

export interface Business {
  id: string;
  name: string;
  category: Category;
  description: string;
  /** WhatsApp number in full international format WITHOUT '+' or spaces, e.g. "254712345678". */
  whatsapp: string;
  /** Emoji or short glyph used as the card avatar. Keeps the MVP image-free and fast. */
  emoji: string;
  /**
   * Optional shop logo / storefront photo (any URL — local `/img/...` or
   * remote). When absent the UI falls back to the emoji tile, so it's always
   * optional and the directory works fully image-free.
   */
  imageUrl?: string;
  hours: OperatingHours;
  products: Product[];

  /**
   * Whether this vendor runs their own delivery/fulfilment. When false, the
   * checkout dispatch engine also notifies the platform boda rider to handle
   * pickup & drop-off for this vendor's items. Defaults to false when absent.
   */
  hasOwnDelivery?: boolean;

  /**
   * "shop" (default) is a standard retail listing; "micro" marks a free-listing
   * micro-service provider (e.g. Mama Mboga, Mama Fua). Absent === "shop".
   */
  merchantType?: MerchantType;
}

/** A line in a customer's draft order. */
export interface OrderLine {
  product: Product;
  quantity: number;
}

/**
 * A single line in the cross-vendor shopping cart. Unlike OrderLine, it records
 * which vendor the product belongs to so the cart can hold items from many
 * vendors at once and split them back apart at checkout.
 */
export interface CartItem {
  businessId: string;
  product: Product;
  quantity: number;
}

/** Cart items grouped under the vendor that fulfils them, for checkout. */
export interface VendorGroup {
  business: Business;
  lines: OrderLine[];
  /** Sum of price × quantity for this vendor's lines only. */
  subtotal: number;
  /** Delivery fee applied for this vendor (0 when the vendor self-delivers). */
  deliveryFee: number;
}
