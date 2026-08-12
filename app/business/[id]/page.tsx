"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Header from "@/components/Header";
import CategoryBadge from "@/components/CategoryBadge";
import MerchantBadge from "@/components/MerchantBadge";
import OpenStatus from "@/components/OpenStatus";
import OrderBuilder from "@/components/OrderBuilder";
import ShopAvatar from "@/components/ShopAvatar";
import { weeklySchedule } from "@/lib/hours";
import { getBusiness } from "@/lib/store";
import type { Business } from "@/lib/types";

export default function BusinessProfilePage() {
  const params = useParams<{ id: string }>();
  const [business, setBusiness] = useState<Business | null | undefined>(undefined);
  const [showHours, setShowHours] = useState(false);

  // Read from the client store after mount (data lives in localStorage/seed).
  useEffect(() => {
    setBusiness(getBusiness(params.id) ?? null);
  }, [params.id]);

  if (business === undefined) {
    return (
      <main>
        <Header subtle />
        <p className="py-20 text-center text-sm text-slate-400">Loading…</p>
      </main>
    );
  }

  if (business === null) {
    // Not found in store — show a friendly inline 404 rather than crashing.
    return (
      <main>
        <Header subtle />
        <div className="px-4 py-20 text-center">
          <p className="text-3xl">🤷</p>
          <p className="mt-2 font-medium text-slate-700">Business not found</p>
          <a href="/" className="mt-3 inline-block text-sm text-brand-700 underline">
            Back to directory
          </a>
        </div>
      </main>
    );
  }

  const schedule = weeklySchedule(business);

  return (
    <main className="pb-6">
      <Header subtle />

      <div className="mx-auto max-w-2xl">
        {/* ---- Business hero ---- */}
        <section className="px-4 pt-4">
        <div className="flex items-start gap-3">
          <ShopAvatar business={business} size="lg" />
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold text-slate-900">{business.name}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <CategoryBadge category={business.category} />
              <MerchantBadge type={business.merchantType} />
              <OpenStatus hours={business.hours} />
            </div>
          </div>
        </div>

        <p className="mt-3 text-sm text-slate-600">{business.description}</p>

        {/* Delivery mode — sets expectations before ordering. */}
        <p className="mt-2 text-xs font-medium text-slate-500">
          {business.hasOwnDelivery
            ? "🚚 Runs their own delivery"
            : "🛵 Delivered by an Imara boda rider"}
        </p>

        {/* Collapsible full weekly hours */}
        <button
          type="button"
          onClick={() => setShowHours((s) => !s)}
          className="mt-3 text-xs font-medium text-brand-700"
        >
          {showHours ? "Hide hours ▲" : "View full hours ▼"}
        </button>
        {showHours && (
          <ul className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white text-sm">
            {schedule.map((row) => (
              <li
                key={row.day}
                className="flex justify-between px-3 py-2 odd:bg-slate-50"
              >
                <span className="text-slate-600">{row.day}</span>
                <span className="font-medium text-slate-800">{row.text}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="my-4 h-px bg-slate-100" />

      {/* ---- The order builder ---- */}
      <section className="px-4">
        <OrderBuilder business={business} />
      </section>
      </div>
    </main>
  );
}
