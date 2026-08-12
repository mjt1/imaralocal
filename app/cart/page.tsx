"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import MerchantBadge from "@/components/MerchantBadge";
import ShopAvatar from "@/components/ShopAvatar";
import ProductThumb from "@/components/ProductThumb";
import { SupportCard } from "@/components/SupportLink";
import { useBusinesses } from "@/lib/store";
import { useCart, addToCart, clearCart } from "@/lib/cart";
import { groupCart, checkoutTotals } from "@/lib/checkout";
import { formatPrice, type OrderDetails } from "@/lib/whatsapp";
import { isValidMpesaCode, normalizeMpesaCode, mpesaTarget } from "@/lib/mpesa";
import { recordOrder } from "@/lib/orders";

/**
 * The unified, multi-vendor cart + checkout.
 *
 * Reviews items grouped per shop (re-priced from live vendor data), collects
 * delivery details once, shows the fee breakdown (platform fee + per-vendor
 * delivery), then takes an M-Pesa payment. On confirm the order is recorded and
 * the vendors are notified by the platform (they pick it up from the vendor
 * dashboard) — the customer just gets a single "order is being processed"
 * confirmation, no manual messaging required.
 */
export default function CartPage() {
  const businesses = useBusinesses();
  const cart = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [phase, setPhase] = useState<"cart" | "payment">("cart");
  const [code, setCode] = useState("");
  const [placed, setPlaced] = useState(false);

  const groups = useMemo(
    () => (businesses && cart ? groupCart(cart, businesses) : []),
    [businesses, cart]
  );
  const totals = useMemo(() => checkoutTotals(groups), [groups]);

  const details: OrderDetails = { customerName: name, phone, address, note };
  const normalizedCode = normalizeMpesaCode(code);
  const codeValid = isValidMpesaCode(code);
  const target = mpesaTarget();

  const loading = businesses === null || cart === null;
  const isEmpty = !loading && groups.length === 0;
  const canCheckout = name.trim() !== "" && address.trim() !== "";

  /**
   * One-click confirm: record the order (which notifies vendors via the vendor
   * dashboard), clear the cart, and show the "being processed" screen.
   */
  const handleComplete = () => {
    if (!codeValid) return;
    const order = recordOrder({
      mpesaCode: normalizedCode,
      total: totals.grandTotal,
      details,
      items: cart ?? [],
      vendorIds: groups.map((g) => g.business.id),
    });
    clearCart();
    setPlaced(true);
    // Store the order ref so the success screen can show it.
    sessionStorage.setItem("lastOrderRef", order.ref);
  };

  /* ---------------- Loading & empty states ---------------- */
  if (loading) {
    return (
      <main>
        <Header subtle />
        <p className="py-20 text-center text-sm text-slate-400">Loading…</p>
      </main>
    );
  }

  /* ---------------- Success state ---------------- */
  if (placed) {
    const orderRef =
      typeof window !== "undefined"
        ? sessionStorage.getItem("lastOrderRef") ?? undefined
        : undefined;

    return (
      <main>
        <Header subtle />
        <div className="mx-auto max-w-md px-4 py-8">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 text-center">
            <p className="text-5xl">✅</p>
            <p className="mt-3 text-lg font-bold text-slate-900">
              Your order is being processed
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Payment received (M-Pesa code{" "}
              <span className="font-semibold text-slate-700">{normalizedCode}</span>).
              We&apos;ve notified the shop{groups.length === 1 ? "" : "s"} — they&apos;ll
              confirm and prepare your order shortly.
            </p>
            {orderRef && (
              <p className="mt-2 text-xs text-slate-500">
                Your order number is{" "}
                <span className="font-mono font-semibold text-slate-700">{orderRef}</span>
                . Keep it handy if you need to reach support.
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <Link
              href="/orders"
              className="inline-block rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Track my order
            </Link>
            <Link
              href="/"
              className="inline-block rounded-xl px-5 py-3 text-center text-sm font-medium text-slate-500 hover:text-slate-700"
            >
              Continue shopping
            </Link>
          </div>

          <div className="mt-6">
            <SupportCard orderRef={orderRef} />
          </div>
        </div>
      </main>
    );
  }

  if (isEmpty) {
    return (
      <main>
        <Header subtle />
        <div className="mx-auto max-w-md px-4 py-20 text-center">
          <p className="text-4xl">🛒</p>
          <p className="mt-3 font-semibold text-slate-800">Your cart is empty</p>
          <p className="mt-1 text-sm text-slate-500">
            Browse the directory and add items from any shops you like — they all
            check out together here.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Browse shops
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="pb-10">
      <Header subtle />

      <div className="mx-auto max-w-2xl px-4 pt-4">
        <h1 className="text-lg font-bold text-slate-900">
          {phase === "payment" ? "Payment" : "Your cart"}
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          {groups.length} shop{groups.length === 1 ? "" : "s"} ·{" "}
          {totals.platformDeliveries > 0
            ? `${totals.platformDeliveries} boda delivery${
                totals.platformDeliveries === 1 ? "" : "ies"
              }`
            : "all self-delivered"}
        </p>

        {/* ---------------- Per-vendor groups ---------------- */}
        <div className="mt-4 space-y-4">
          {groups.map((g) => (
            <section
              key={g.business.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <header className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/60 p-3">
                <ShopAvatar business={g.business} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">
                    {g.business.name}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2">
                    <MerchantBadge type={g.business.merchantType} />
                    <span className="text-xs text-slate-500">
                      {g.business.hasOwnDelivery
                        ? "🚚 Own delivery"
                        : `🛵 Boda · ${formatPrice(g.deliveryFee)}`}
                    </span>
                  </div>
                </div>
              </header>

              <ul className="divide-y divide-slate-100">
                {g.lines.map((l) => (
                  <li
                    key={l.product.id}
                    className="flex items-center gap-3 p-3"
                  >
                    <ProductThumb product={l.product} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {l.product.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatPrice(l.product.price)}
                        {l.product.unit ? ` · ${l.product.unit}` : ""}
                      </p>
                    </div>

                    {phase === "payment" ? (
                      <span className="text-sm font-medium tabular-nums text-slate-600">
                        × {l.quantity}
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Remove one ${l.product.name}`}
                          onClick={() =>
                            addToCart(g.business.id, l.product, -1)
                          }
                          className="h-8 w-8 rounded-full border border-slate-200 text-lg font-medium text-slate-600"
                        >
                          −
                        </button>
                        <span className="w-5 text-center text-sm font-semibold tabular-nums">
                          {l.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Add one ${l.product.name}`}
                          onClick={() => addToCart(g.business.id, l.product, 1)}
                          className="h-8 w-8 rounded-full border border-brand-200 bg-brand-50 text-lg font-medium text-brand-700"
                        >
                          +
                        </button>
                      </div>
                    )}

                    <span className="w-20 shrink-0 text-right text-sm font-semibold tabular-nums text-slate-800">
                      {formatPrice(l.product.price * l.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex justify-between border-t border-slate-100 px-3 py-2 text-sm">
                <span className="text-slate-500">Subtotal</span>
                <span className="font-semibold text-slate-800">
                  {formatPrice(g.subtotal)}
                </span>
              </div>
            </section>
          ))}
        </div>

        {/* ---------------- Fee breakdown ---------------- */}
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 text-sm">
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Items subtotal</span>
            <span className="tabular-nums text-slate-800">
              {formatPrice(totals.itemsSubtotal)}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-500">
              Delivery{" "}
              {totals.platformDeliveries > 0 &&
                `(${totals.platformDeliveries} × boda)`}
            </span>
            <span className="tabular-nums text-slate-800">
              {formatPrice(totals.deliveryTotal)}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Platform fee</span>
            <span className="tabular-nums text-slate-800">
              {formatPrice(totals.platformFee)}
            </span>
          </div>
          <div className="mt-1 flex justify-between border-t border-slate-100 pt-2">
            <span className="font-semibold text-slate-900">Total</span>
            <span className="text-lg font-bold tabular-nums text-slate-900">
              {formatPrice(totals.grandTotal)}
            </span>
          </div>
        </div>

        {/* ---------------- Details / payment ---------------- */}
        {phase === "cart" ? (
          <>
            <div className="mt-4 space-y-3">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name *"
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                inputMode="tel"
                placeholder="Your phone (for the rider)"
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Delivery address / landmark *"
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Note (optional) — e.g. call on arrival"
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
            </div>

            <button
              type="button"
              disabled={!canCheckout}
              onClick={() => setPhase("payment")}
              className="mt-4 w-full rounded-xl bg-brand-600 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              {canCheckout
                ? "Continue to payment →"
                : "Add your name & address to continue"}
            </button>
          </>
        ) : (
          <div className="mt-5 space-y-4">
            {/* ---- M-Pesa payment card ---- */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
              <div className="flex items-center gap-2">
                <span className="text-xl">📲</span>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-emerald-800">
                  Pay with M-Pesa
                </h2>
              </div>

              <p className="mt-2 text-xs text-emerald-900/80">
                Pay <span className="font-semibold">{formatPrice(totals.grandTotal)}</span>{" "}
                on your phone, then paste the confirmation code below.
              </p>

              <dl className="mt-3 space-y-2 rounded-xl bg-white p-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">Pay to</dt>
                  <dd className="font-semibold text-slate-900">
                    {target.businessName}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500">{target.numberLabel}</dt>
                  <dd className="text-lg font-bold tabular-nums tracking-wide text-slate-900">
                    {target.number}
                  </dd>
                </div>
                <p className="text-[11px] text-slate-400">{target.howTo}</p>
                {target.accountRef && (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Account</dt>
                    <dd className="font-semibold text-slate-900">
                      {target.accountRef}
                    </dd>
                  </div>
                )}
                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2">
                  <dt className="text-slate-500">Amount</dt>
                  <dd className="text-lg font-bold tabular-nums text-emerald-700">
                    {formatPrice(totals.grandTotal)}
                  </dd>
                </div>
              </dl>

              <label className="mt-3 block text-xs font-medium text-slate-600">
                M-Pesa confirmation code
              </label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. QKJ98XYZ12"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                className={`mt-1 w-full rounded-xl border bg-white p-3 text-sm uppercase tracking-wide outline-none focus:ring-2 ${
                  code === ""
                    ? "border-slate-200 focus:border-brand-500 focus:ring-brand-100"
                    : codeValid
                    ? "border-emerald-400 focus:ring-emerald-100"
                    : "border-red-300 focus:ring-red-100"
                }`}
              />
              {code !== "" &&
                (codeValid ? (
                  <p className="mt-1 text-xs font-medium text-emerald-600">
                    ✓ Code looks good — you&apos;re ready to confirm.
                  </p>
                ) : (
                  <p className="mt-1 text-xs font-medium text-red-500">
                    That doesn&apos;t look like a valid M-Pesa code.
                  </p>
                ))}
            </div>

            {/* ---- One-click confirm — platform notifies the vendors ---- */}
            <button
              type="button"
              disabled={!codeValid}
              onClick={handleComplete}
              className="w-full rounded-xl bg-brand-600 py-3.5 text-base font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              {codeValid
                ? `Confirm order · ${formatPrice(totals.grandTotal)}`
                : "Enter your M-Pesa code to confirm"}
            </button>
            <p className="text-center text-xs text-slate-400">
              We&apos;ll notify {groups.length} shop{groups.length === 1 ? "" : "s"} and
              send your order for processing — no messaging needed on your side.
            </p>

            <button
              type="button"
              onClick={() => setPhase("cart")}
              className="w-full text-center text-sm text-slate-500 underline"
            >
              ← Back to cart
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
