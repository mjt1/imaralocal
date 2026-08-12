"use client";

import Link from "next/link";
import { useCart, cartCount } from "@/lib/cart";

/**
 * Header cart button with a live item-count badge. Renders `null` on the count
 * until the cart hydrates from localStorage (avoids an SSR/first-paint flash of
 * a stale number). `tone` matches the two header styles: the branded home
 * header (on-brand orange) vs. the subtle inner-page bar.
 */
export default function CartLink({ tone = "brand" }: { tone?: "brand" | "subtle" }) {
  const cart = useCart();
  const count = cart ? cartCount(cart) : 0;

  const base =
    "relative inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition";
  const styles =
    tone === "brand"
      ? "bg-white/15 text-white hover:bg-white/25"
      : "border border-slate-200 text-slate-600 hover:border-slate-300";

  return (
    <Link href="/cart" className={`${base} ${styles}`} aria-label={`Cart, ${count} item(s)`}>
      <span aria-hidden>🛒</span>
      <span>Cart</span>
      {count > 0 && (
        <span className="ml-0.5 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white ring-2 ring-white/70">
          {count}
        </span>
      )}
    </Link>
  );
}
