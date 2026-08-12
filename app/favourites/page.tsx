"use client";

import { useMemo } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import BusinessCard from "@/components/BusinessCard";
import { useBusinesses } from "@/lib/store";
import { useFavourites } from "@/lib/favourites";

export default function FavouritesPage() {
  const businesses = useBusinesses();
  const favourites = useFavourites();

  const loading = businesses === null || favourites === null;

  const saved = useMemo(() => {
    if (!businesses || !favourites) return [];
    const order = new Map(favourites.map((id, i) => [id, i]));
    return businesses
      .filter((b) => order.has(b.id))
      .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
  }, [businesses, favourites]);

  return (
    <main className="pb-10">
      <Header subtle />

      <div className="mx-auto max-w-6xl px-4 pt-4">
        <h1 className="text-lg font-bold text-slate-900">Saved shops</h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Your bookmarked businesses, ready to reorder from.
        </p>

        {loading && (
          <p className="py-16 text-center text-sm text-slate-400">Loading…</p>
        )}

        {!loading && saved.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
            <p className="text-3xl">♡</p>
            <p className="mt-2 text-sm font-medium text-slate-700">
              Nothing saved yet
            </p>
            <p className="text-xs text-slate-400">
              Tap the heart on any shop to save it here.
            </p>
            <Link
              href="/"
              className="mt-4 inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Browse shops
            </Link>
          </div>
        )}

        {!loading && saved.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((b) => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
