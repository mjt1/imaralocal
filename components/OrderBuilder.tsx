"use client";

import Link from "next/link";
import type { Business } from "@/lib/types";
import { formatPrice } from "@/lib/whatsapp";
import { useCart, addToCart, cartCount } from "@/lib/cart";
import ProductThumb from "./ProductThumb";

/**
 * Per-shop menu with quantity steppers that write straight into the shared,
 * cross-vendor cart (lib/cart.ts). Adding items here does NOT send a WhatsApp
 * message — the customer keeps shopping across shops and completes everything
 * together at /cart. A sticky bar surfaces the live whole-cart count and a link
 * to review & check out.
 */
export default function OrderBuilder({ business }: { business: Business }) {
  const cart = useCart();

  // Quantity of a given product *from this business* currently in the cart.
  const qtyOf = (productId: string) =>
    cart?.find((i) => i.businessId === business.id && i.product.id === productId)
      ?.quantity ?? 0;

  const totalCount = cart ? cartCount(cart) : 0;

  return (
    <div>
      {/* ---- Menu / product list with steppers ---- */}
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
        Menu
      </h2>
      <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {business.products.map((p) => {
          const q = qtyOf(p.id);
          return (
            <li key={p.id} className="flex items-center gap-3 p-3">
              <ProductThumb product={p} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-900">{p.name}</p>
                <p className="text-sm text-slate-500">
                  {formatPrice(p.price)}
                  {p.unit ? ` · ${p.unit}` : ""}
                </p>
              </div>

              {/* Quantity stepper — writes to the shared cart */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Remove one ${p.name}`}
                  onClick={() => addToCart(business.id, p, -1)}
                  disabled={q === 0}
                  className="h-9 w-9 rounded-full border border-slate-200 text-lg font-medium text-slate-600 disabled:opacity-30"
                >
                  −
                </button>
                <span className="w-5 text-center text-sm font-semibold tabular-nums">
                  {q}
                </span>
                <button
                  type="button"
                  aria-label={`Add one ${p.name}`}
                  onClick={() => addToCart(business.id, p, 1)}
                  className="h-9 w-9 rounded-full border border-brand-200 bg-brand-50 text-lg font-medium text-brand-700"
                >
                  +
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-3 text-center text-xs text-slate-400">
        Add items from as many shops as you like, then check out together.
      </p>

      {/* ---- Sticky cart bar ---- */}
      <div className="sticky bottom-0 -mx-4 mt-5 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
        {totalCount > 0 ? (
          <Link
            href="/cart"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-base font-semibold text-white shadow-sm transition active:scale-[0.98] hover:bg-brand-700"
          >
            🛒 View cart · {totalCount} item{totalCount === 1 ? "" : "s"}
          </Link>
        ) : (
          <p className="text-center text-sm text-slate-400">
            Tap + to add items to your cart.
          </p>
        )}
      </div>
    </div>
  );
}
