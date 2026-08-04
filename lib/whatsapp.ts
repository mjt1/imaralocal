import type { Business, OrderLine } from "./types";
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
  note?: string;
}

/**
 * Builds a pre-formatted, human-readable WhatsApp order message from the
 * selected line items and delivery details. Kept plain-text so it reads well
 * inside the WhatsApp chat.
 */
export function buildOrderMessage(
  business: Business,
  lines: OrderLine[],
  details: OrderDetails
): string {
  const items = lines
    .filter((l) => l.quantity > 0)
    .map(
      (l) =>
        `• ${l.quantity} × ${l.product.name}${
          l.product.unit ? ` (${l.product.unit})` : ""
        } — ${formatPrice(l.product.price * l.quantity)}`
    )
    .join("\n");

  const total = formatPrice(orderTotal(lines));

  const parts = [
    `*New order via ${APP_NAME}*`,
    ``,
    `*Shop:* ${business.name}`,
    ``,
    `*Items:*`,
    items || "(no items selected)",
    ``,
    `*Total:* ${total}`,
    ``,
    `*Name:* ${details.customerName || "-"}`,
    `*Delivery to:* ${details.address || "-"}`,
  ];

  if (details.note && details.note.trim()) {
    parts.push(`*Note:* ${details.note.trim()}`);
  }

  parts.push(``, `Thank you! 🙏`);
  return parts.join("\n");
}

/**
 * Returns a wa.me deep link that opens a chat with the business and pre-fills
 * `text`. Works on both mobile and desktop WhatsApp.
 */
export function whatsappLink(whatsapp: string, text: string): string {
  const number = whatsapp.replace(/[^0-9]/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/** Simple "just say hello / enquire" link with no order attached. */
export function contactLink(business: Business): string {
  const text = `Hi ${business.name}, I found you on ${APP_NAME} and I'd like to enquire.`;
  return whatsappLink(business.whatsapp, text);
}
