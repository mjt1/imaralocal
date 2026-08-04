"use client";

import { useMemo, useState } from "react";
import type { Business, OrderLine } from "@/lib/types";
import {
  buildOrderMessage,
  formatPrice,
  orderTotal,
  whatsappLink,
} from "@/lib/whatsapp";
import WhatsAppButton from "./WhatsAppButton";

/**
 * The WhatsApp Order Generator.
 *
 * Customers set quantities per product, fill in name + delivery address, and
 * "Send Order" opens a WhatsApp chat with the shop pre-filled with a tidy,
 * itemized message + total. No cart, no checkout, no payment gateway — the
 * order is completed conversationally inside WhatsApp.
 */
export default function OrderBuilder({ business }: { business: Business }) {
  // Quantity per product id.
  const [qty, setQty] = useState<Record<string, number>>({});
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");

  const setQuantity = (id: string, next: number) =>
    setQty((prev) => ({ ...prev, [id]: Math.max(0, next) }));

  const lines: OrderLine[] = useMemo(
    () =>
      business.products
        .map((product) => ({ product, quantity: qty[product.id] || 0 }))
        .filter((l) => l.quantity > 0),
    [business.products, qty]
  );

  const total = orderTotal(lines);
  const hasItems = lines.length > 0;

  const href = hasItems
    ? whatsappLink(
        business.whatsapp,
        buildOrderMessage(business, lines, {
          customerName: name,
          address,
          note,
        })
      )
    : undefined;

  return (
    <div>
      {/* ---- Menu / product list with steppers ---- */}
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
        Menu
      </h2>
      <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {business.products.map((p) => {
          const q = qty[p.id] || 0;
          return (
            <li key={p.id} className="flex items-center gap-3 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-900">{p.name}</p>
                <p className="text-sm text-slate-500">
                  {formatPrice(p.price)}
                  {p.unit ? ` · ${p.unit}` : ""}
                </p>
              </div>

              {/* Quantity stepper */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Remove one ${p.name}`}
                  onClick={() => setQuantity(p.id, q - 1)}
                  disabled={q === 0}
                  className="h-8 w-8 rounded-full border border-slate-200 text-lg font-medium text-slate-600 disabled:opacity-30"
                >
                  −
                </button>
                <span className="w-5 text-center text-sm font-semibold tabular-nums">
                  {q}
                </span>
                <button
                  type="button"
                  aria-label={`Add one ${p.name}`}
                  onClick={() => setQuantity(p.id, q + 1)}
                  className="h-8 w-8 rounded-full border border-brand-200 bg-brand-50 text-lg font-medium text-brand-700"
                >
                  +
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {/* ---- Delivery details ---- */}
      <div className="mt-5 space-y-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Delivery address / landmark"
          className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Note (optional) — e.g. call on arrival"
          className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
      </div>

      {/* ---- Sticky order summary + send ---- */}
      <div className="sticky bottom-0 -mx-4 mt-5 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-slate-500">
            {lines.reduce((n, l) => n + l.quantity, 0)} item(s)
          </span>
          <span className="text-lg font-bold text-slate-900">
            {formatPrice(total)}
          </span>
        </div>
        <WhatsAppButton href={href}>
          {hasItems ? "Send Order on WhatsApp" : "Select items to order"}
        </WhatsAppButton>
        {!hasItems && (
          <p className="mt-1 text-center text-xs text-slate-400">
            Add at least one item using the + buttons above.
          </p>
        )}
      </div>
    </div>
  );
}
