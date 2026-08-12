import type { Business, CartItem, VendorGroup } from "./types";
import { PLATFORM_DELIVERY_FEE, PLATFORM_FEE } from "./config";

/**
 * Checkout math: turn a flat, multi-vendor cart into per-vendor groups and
 * compute the fees the customer pays.
 *
 * Fee model (see lib/config.ts):
 *   • PLATFORM_FEE          — flat convenience fee, charged ONCE per checkout.
 *   • PLATFORM_DELIVERY_FEE — flat, charged PER vendor the platform must deliver
 *                             for, i.e. vendors with hasOwnDelivery === false.
 *                             Vendors who self-deliver contribute 0.
 */

/** A vendor's delivery fee: 0 if they run their own delivery, else the flat platform fee. */
export function vendorDeliveryFee(business: Business): number {
  return business.hasOwnDelivery ? 0 : PLATFORM_DELIVERY_FEE;
}

/**
 * Group the cart by vendor, re-resolving each line against the *live* business
 * list so prices/units always reflect current admin data (the cart only stores
 * a snapshot). Lines whose vendor or product no longer exists are dropped.
 * Groups come back sorted by vendor name for a stable checkout order.
 */
export function groupCart(
  cart: CartItem[],
  businesses: Business[]
): VendorGroup[] {
  const byId = new Map(businesses.map((b) => [b.id, b]));
  const groups = new Map<string, VendorGroup>();

  for (const item of cart) {
    const business = byId.get(item.businessId);
    if (!business) continue;

    // Prefer the live product record; fall back to the cart snapshot.
    const product =
      business.products.find((p) => p.id === item.product.id) ?? item.product;

    let group = groups.get(business.id);
    if (!group) {
      group = {
        business,
        lines: [],
        subtotal: 0,
        deliveryFee: vendorDeliveryFee(business),
      };
      groups.set(business.id, group);
    }

    group.lines.push({ product, quantity: item.quantity });
    group.subtotal += product.price * item.quantity;
  }

  return [...groups.values()].sort((a, b) =>
    a.business.name.localeCompare(b.business.name)
  );
}

export interface CheckoutTotals {
  /** Sum of every vendor subtotal (goods only). */
  itemsSubtotal: number;
  /** Sum of all per-vendor delivery fees. */
  deliveryTotal: number;
  /** Flat platform fee (0 when the cart is empty). */
  platformFee: number;
  /** Grand total the customer pays. */
  grandTotal: number;
  /** Count of vendors the platform boda rider must deliver for. */
  platformDeliveries: number;
}

/** Roll per-vendor groups up into the customer-facing totals. */
export function checkoutTotals(groups: VendorGroup[]): CheckoutTotals {
  const itemsSubtotal = groups.reduce((s, g) => s + g.subtotal, 0);
  const deliveryTotal = groups.reduce((s, g) => s + g.deliveryFee, 0);
  const platformFee = groups.length > 0 ? PLATFORM_FEE : 0;
  const platformDeliveries = groups.filter(
    (g) => !g.business.hasOwnDelivery
  ).length;

  return {
    itemsSubtotal,
    deliveryTotal,
    platformFee,
    grandTotal: itemsSubtotal + deliveryTotal + platformFee,
    platformDeliveries,
  };
}
