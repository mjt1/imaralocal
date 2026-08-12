"use client";

import Link from "next/link";
import Header from "@/components/Header";
import OrderFeedback from "@/components/OrderFeedback";
import { SupportLink } from "@/components/SupportLink";
import { formatPrice } from "@/lib/whatsapp";
import { useOrders, ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/orders";

/** Colour chip per lifecycle status. */
const STATUS_STYLES: Record<OrderStatus, string> = {
  processing: "bg-amber-100 text-amber-700",
  confirmed: "bg-sky-100 text-sky-700",
  ready: "bg-indigo-100 text-indigo-700",
  fulfilled: "bg-emerald-100 text-emerald-700",
};

/** Human-friendly date without pulling in a date library. */
function formatWhen(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export default function OrdersPage() {
  const orders = useOrders();

  return (
    <main className="pb-10">
      <Header subtle />

      <div className="mx-auto max-w-2xl px-4 pt-4">
        <h1 className="text-lg font-bold text-slate-900">My orders</h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Track everything you&apos;ve ordered and its progress.
        </p>

        {orders === null && (
          <p className="py-16 text-center text-sm text-slate-400">Loading…</p>
        )}

        {orders !== null && orders.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
            <p className="text-3xl">📦</p>
            <p className="mt-2 text-sm font-medium text-slate-700">
              No orders yet
            </p>
            <Link
              href="/"
              className="mt-4 inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Start shopping
            </Link>
          </div>
        )}

        <div className="mt-4 space-y-4">
          {(orders ?? []).map((o) => {
            const status = o.status ?? "processing";
            const itemCount = o.items.reduce((n, i) => n + i.quantity, 0);
            return (
              <section
                key={o.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <header className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/60 p-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold tracking-wide text-brand-700">
                      {o.ref ?? o.id}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {formatPrice(o.total)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatWhen(o.placedAt)} · {itemCount} item
                      {itemCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
                  >
                    {ORDER_STATUS_LABELS[status]}
                  </span>
                </header>

                <ul className="divide-y divide-slate-100">
                  {o.items.map((i) => (
                    <li
                      key={`${i.businessId}-${i.product.id}`}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                    >
                      <span className="min-w-0 truncate text-slate-700">
                        {i.quantity} × {i.product.name}
                      </span>
                      <span className="shrink-0 tabular-nums text-slate-500">
                        {formatPrice(i.product.price * i.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="flex items-center justify-between border-t border-slate-100 px-3 py-2 text-xs text-slate-400">
                  <span>Paid via M-Pesa</span>
                  <span className="font-mono tracking-wide text-slate-500">
                    {o.mpesaCode}
                  </span>
                </div>

                {/* Feedback loop: once the platform marks an order fulfilled,
                    prompt the customer to rate & review. */}
                {status === "fulfilled" && <OrderFeedback order={o} />}

                <div className="border-t border-slate-100 px-3 py-2">
                  <SupportLink orderRef={o.ref} />
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
