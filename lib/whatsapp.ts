import type { OrderLine, VendorGroup } from "./types";
import type { MpesaPayment } from "./mpesa";
import { APP_NAME, CURRENCY } from "./config";

/** Formats a number as a currency string, e.g. 620 -> "KSh 620". */
export function formatPrice(value: number): string {
  return `${CURRENCY} ${value.toLocaleString()}`;
}

/** Sum of all order lines (price * quantity). */
export function orderTotal(lines: OrderLine[]): number {
  return lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
}

export interface OrderDetails {
  customerName: string;
  address: string;
  /** Optional customer phone — handy for the boda rider to coordinate drop-off. */
  phone?: string;
  note?: string;
}

/** Renders order lines as WhatsApp bullet text. `priced` toggles the money column. */
function renderLines(lines: OrderLine[], priced = true): string {
  const rows = lines
    .filter((l) => l.quantity > 0)
    .map((l) => {
      const unit = l.product.unit ? ` (${l.product.unit})` : "";
      const price = priced
        ? ` — ${formatPrice(l.product.price * l.quantity)}`
        : "";
      return `• ${l.quantity} × ${l.product.name}${unit}${price}`;
    });
  return rows.join("\n");
}

/* ------------------------------ wa.me links ------------------------------ */

/**
 * Returns a wa.me deep link that opens a chat with the given number and
 * pre-fills `text`. Works on both mobile and desktop WhatsApp. Used only for
 * the platform's own order/logistics dispatch — customers never chat shops
 * directly; every order flows through checkout.
 */
export function whatsappLink(whatsapp: string, text: string): string {
  const number = whatsapp.replace(/[^0-9]/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/** The "Paid via M-Pesa" reference line vendors & the rider use to verify payment. */
function paymentLine(payment: MpesaPayment): string {
  return `*Payment:* ✅ Paid via M-Pesa — Code: ${payment.code}`;
}

/* ------------------------- Split order messages -------------------------- */

/**
 * Builds the itemized order message sent directly to ONE vendor's WhatsApp.
 * Shows that vendor's items + subtotal and how their order will be delivered
 * (their own delivery, or an Imara boda pickup). The platform convenience fee
 * is intentionally omitted here — the vendor only needs their own numbers.
 */
export function buildVendorMessage(
  group: VendorGroup,
  details: OrderDetails,
  payment: MpesaPayment
): string {
  const deliveryLine = group.business.hasOwnDelivery
    ? `*Delivery:* Your own delivery`
    : `*Delivery:* Imara boda pickup — ${formatPrice(group.deliveryFee)}`;

  const parts = [
    `*New order via ${APP_NAME}*`,
    ``,
    `*Shop:* ${group.business.name}`,
    ``,
    `*Items:*`,
    renderLines(group.lines) || "(no items selected)",
    ``,
    `*Items subtotal:* ${formatPrice(group.subtotal)}`,
    deliveryLine,
    paymentLine(payment),
    ``,
    `*Customer:* ${details.customerName || "-"}`,
  ];

  if (details.phone?.trim()) parts.push(`*Phone:* ${details.phone.trim()}`);
  parts.push(`*Deliver to:* ${details.address || "-"}`);
  if (details.note?.trim()) parts.push(`*Note:* ${details.note.trim()}`);

  parts.push(``, `Payment confirmed — please prepare the order. Thank you! 🙏`);
  return parts.join("\n");
}

/**
 * Builds the pickup/drop-off notification sent to the platform logistics/boda
 * rider for a vendor that does NOT run its own delivery. Gives the rider the
 * pickup shop (+ contact), the drop-off customer (+ contact), the goods to
 * collect, and the agreed fee.
 */
export function buildLogisticsMessage(
  group: VendorGroup,
  details: OrderDetails,
  payment: MpesaPayment
): string {
  const parts = [
    `*${APP_NAME} — Boda pickup request* 🛵`,
    ``,
    `*Pick up from:* ${group.business.name}`,
    `*Shop WhatsApp:* ${group.business.whatsapp}`,
    ``,
    `*Deliver to:* ${details.customerName || "Customer"}`,
    `*Drop-off:* ${details.address || "-"}`,
  ];

  if (details.phone?.trim()) {
    parts.push(`*Customer phone:* ${details.phone.trim()}`);
  }

  parts.push(
    ``,
    `*Items to collect:*`,
    renderLines(group.lines, false) || "(no items)",
    ``,
    `*Delivery fee:* ${formatPrice(group.deliveryFee)}`,
    paymentLine(payment)
  );

  if (details.note?.trim()) parts.push(`*Note:* ${details.note.trim()}`);
  return parts.join("\n");
}

/* --------------------------- Dispatch engine ----------------------------- */

/**
 * One outbound WhatsApp message the customer sends at checkout. The dispatch
 * engine turns a multi-vendor cart into an ordered list of these:
 *   • one "vendor" message per shop, and
 *   • one "logistics" message per shop that lacks its own delivery.
 */
export interface DispatchItem {
  id: string;
  kind: "vendor" | "logistics";
  /** Short heading for the dispatch card. */
  title: string;
  /** One-line explanation of what this message does. */
  subtitle: string;
  /** Destination number (digits only, for display). */
  toWhatsapp: string;
  /** Pre-filled wa.me deep link. */
  href: string;
}

/**
 * Fan a checkout out into split WhatsApp messages: an itemized order to every
 * vendor, plus a boda pickup request to `logisticsNumber` for every vendor
 * without its own delivery. Vendor orders come first, then pickups.
 */
export function buildDispatch(
  groups: VendorGroup[],
  details: OrderDetails,
  payment: MpesaPayment,
  logisticsNumber: string
): DispatchItem[] {
  const vendorItems: DispatchItem[] = groups.map((g) => ({
    id: `vendor-${g.business.id}`,
    kind: "vendor",
    title: `Order → ${g.business.name}`,
    subtitle: "Itemized order straight to the shop",
    toWhatsapp: g.business.whatsapp,
    href: whatsappLink(g.business.whatsapp, buildVendorMessage(g, details, payment)),
  }));

  const logisticsItems: DispatchItem[] = groups
    .filter((g) => !g.business.hasOwnDelivery)
    .map((g) => ({
      id: `logistics-${g.business.id}`,
      kind: "logistics",
      title: `Boda pickup ← ${g.business.name}`,
      subtitle: "Sends the rider to collect & deliver",
      toWhatsapp: logisticsNumber,
      href: whatsappLink(logisticsNumber, buildLogisticsMessage(g, details, payment)),
    }));

  return [...vendorItems, ...logisticsItems];
}
