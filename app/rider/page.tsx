"use client";

import { useMemo, useState } from "react";
import Header from "@/components/Header";
import StarRating from "@/components/StarRating";
import { ADMIN_PASSWORD, RIDER_PASSWORD } from "@/lib/config";
import { formatPrice } from "@/lib/whatsapp";
import {
  useOrders,
  setOrderStatus,
  ORDER_STATUS_LABELS,
  type OrderRecord,
  type OrderStatus,
} from "@/lib/orders";

/**
 * Rider / admin delivery dashboard (gated by RIDER_PASSWORD or ADMIN_PASSWORD).
 *
 * Riders advance an order through its lifecycle and, crucially, mark a delivery
 * done — which completes the order (status → "fulfilled"). Completing an order
 * is what triggers the customer's rating/feedback prompt on /orders, closing the
 * loop. Orders live in the same localStorage store as the customer app (the
 * backend-free seam); a real deployment would read/write these over an API.
 */

/** The lifecycle, in order, so we can render a progress control. */
const FLOW: OrderStatus[] = ["processing", "confirmed", "ready", "fulfilled"];

const STATUS_STYLES: Record<OrderStatus, string> = {
  processing: "bg-amber-100 text-amber-700",
  confirmed: "bg-sky-100 text-sky-700",
  ready: "bg-indigo-100 text-indigo-700",
  fulfilled: "bg-emerald-100 text-emerald-700",
};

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

/** A single order row with delivery/status controls. */
function RiderOrderCard({ order }: { order: OrderRecord }) {
  const status = order.status ?? "processing";
  const itemCount = order.items.reduce((n, i) => n + i.quantity, 0);
  const done = status === "fulfilled";

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <header className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/60 p-3">
        <div className="min-w-0">
          <p className="font-mono text-xs font-semibold tracking-wide text-brand-700">
            {order.ref ?? order.id}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-slate-900">
            {order.details.customerName || "Customer"} · {formatPrice(order.total)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {formatWhen(order.placedAt)} · {itemCount} item
            {itemCount === 1 ? "" : "s"}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
        >
          {ORDER_STATUS_LABELS[status]}
        </span>
      </header>

      {/* Delivery details the rider needs */}
      <dl className="space-y-1 px-3 py-2 text-sm">
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 text-slate-400">Drop-off</dt>
          <dd className="text-slate-700">{order.details.address || "—"}</dd>
        </div>
        {order.details.phone && (
          <div className="flex gap-2">
            <dt className="w-16 shrink-0 text-slate-400">Phone</dt>
            <dd>
              <a
                href={`tel:${order.details.phone.replace(/[^0-9+]/g, "")}`}
                className="font-medium text-brand-700"
              >
                {order.details.phone}
              </a>
            </dd>
          </div>
        )}
        {order.details.note && (
          <div className="flex gap-2">
            <dt className="w-16 shrink-0 text-slate-400">Note</dt>
            <dd className="text-slate-700">{order.details.note}</dd>
          </div>
        )}
      </dl>

      {/* Items */}
      <ul className="divide-y divide-slate-100 border-t border-slate-100">
        {order.items.map((i) => (
          <li
            key={`${i.businessId}-${i.product.id}`}
            className="flex items-center justify-between gap-3 px-3 py-1.5 text-sm"
          >
            <span className="min-w-0 truncate text-slate-700">
              {i.quantity} × {i.product.name}
            </span>
          </li>
        ))}
      </ul>

      {/* Status controls */}
      <div className="border-t border-slate-100 p-3">
        <p className="mb-1.5 text-xs font-medium text-slate-500">
          Update status
        </p>
        <div className="flex flex-wrap gap-1.5">
          {FLOW.map((s) => {
            const active = s === status;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setOrderStatus(order.id, s)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-slate-800 text-white"
                    : "border border-slate-200 text-slate-600 hover:border-slate-300"
                }`}
              >
                {ORDER_STATUS_LABELS[s]}
              </button>
            );
          })}
        </div>

        {!done ? (
          <button
            type="button"
            onClick={() => setOrderStatus(order.id, "fulfilled")}
            className="mt-3 w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            ✅ Delivery done — mark order complete
          </button>
        ) : (
          <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/60 px-3 py-2 text-xs">
            <p className="font-medium text-emerald-700">
              Delivered &amp; completed.
            </p>
            {order.ratedAt ? (
              <div className="mt-1 flex items-center gap-2">
                <span className="text-slate-500">Customer rating:</span>
                <StarRating value={order.rating ?? 0} size="sm" />
              </div>
            ) : (
              <p className="mt-0.5 text-slate-400">
                Awaiting the customer&apos;s rating.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default function RiderPage() {
  const orders = useOrders();
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);

  const { active, completed } = useMemo(() => {
    const list = orders ?? [];
    return {
      active: list.filter((o) => (o.status ?? "processing") !== "fulfilled"),
      completed: list.filter((o) => (o.status ?? "processing") === "fulfilled"),
    };
  }, [orders]);

  /* ---------------- Password gate ---------------- */
  if (!authed) {
    return (
      <main>
        <Header subtle />
        <div className="px-4 pt-16">
          <div className="mx-auto max-w-xs rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <p className="text-3xl">🛵</p>
            <h1 className="mt-2 font-bold text-slate-900">Rider dashboard</h1>
            <p className="mt-1 text-sm text-slate-500">
              For riders &amp; admins. Enter your password to manage deliveries.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (pw === RIDER_PASSWORD || pw === ADMIN_PASSWORD) {
                  setAuthed(true);
                  setError(false);
                } else {
                  setError(true);
                }
              }}
              className="mt-4 space-y-2"
            >
              <input
                type="password"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                placeholder="Password"
                autoFocus
                className="w-full rounded-xl border border-slate-200 p-3 text-center text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
              {error && (
                <p className="text-xs text-rose-500">Incorrect password.</p>
              )}
              <button
                type="submit"
                className="w-full rounded-xl bg-brand-600 py-2.5 font-semibold text-white hover:bg-brand-700"
              >
                Unlock
              </button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  /* ---------------- Authenticated dashboard ---------------- */
  return (
    <main className="pb-10">
      <Header subtle />

      <div className="mx-auto max-w-2xl px-4 pt-4">
        <h1 className="text-lg font-bold text-slate-900">Deliveries</h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Advance each order and mark deliveries complete. Completing an order
          asks the customer to rate their experience.
        </p>

        {orders === null && (
          <p className="py-16 text-center text-sm text-slate-400">Loading…</p>
        )}

        {orders !== null && orders.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
            <p className="text-3xl">🛵</p>
            <p className="mt-2 text-sm font-medium text-slate-700">
              No orders yet
            </p>
            <p className="text-xs text-slate-400">
              Placed orders will appear here for delivery.
            </p>
          </div>
        )}

        {/* Active deliveries */}
        {active.length > 0 && (
          <>
            <h2 className="mt-5 text-sm font-semibold text-slate-700">
              Active ({active.length})
            </h2>
            <div className="mt-2 space-y-4">
              {active.map((o) => (
                <RiderOrderCard key={o.id} order={o} />
              ))}
            </div>
          </>
        )}

        {/* Completed deliveries */}
        {completed.length > 0 && (
          <>
            <h2 className="mt-6 text-sm font-semibold text-slate-400">
              Completed ({completed.length})
            </h2>
            <div className="mt-2 space-y-4 opacity-90">
              {completed.map((o) => (
                <RiderOrderCard key={o.id} order={o} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
