"use client";

import { useMemo, useState } from "react";
import Header from "@/components/Header";
import SearchBar from "@/components/SearchBar";
import CategoryBar, { type Filter } from "@/components/CategoryBar";
import BusinessCard from "@/components/BusinessCard";
import { useBusinesses } from "@/lib/store";
import type { Business } from "@/lib/types";

/** Matches a business against the free-text query, searching name, description and product names. */
function matchesQuery(b: Business, q: string): boolean {
  if (!q) return true;
  const needle = q.toLowerCase();
  return (
    b.name.toLowerCase().includes(needle) ||
    b.description.toLowerCase().includes(needle) ||
    b.products.some((p) => p.name.toLowerCase().includes(needle))
  );
}

export default function HomePage() {
  const businesses = useBusinesses();
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    if (!businesses) return [];
    return businesses.filter(
      (b) =>
        (filter === "All" || b.category === filter) && matchesQuery(b, query)
    );
  }, [businesses, filter, query]);

  return (
    <main className="pb-10">
      <Header />

      <div className="sticky top-0 z-[5] border-b border-slate-100 bg-slate-50/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 pt-3">
          <SearchBar value={query} onChange={setQuery} />
          <CategoryBar active={filter} onChange={setFilter} />
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-4 pt-4">
        {/* Loading state before localStorage hydrates. */}
        {businesses === null && (
          <p className="py-16 text-center text-sm text-slate-400">Loading…</p>
        )}

        {businesses !== null && results.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
            <p className="text-3xl">🛒</p>
            <p className="mt-2 text-sm font-medium text-slate-700">
              No businesses found
            </p>
            <p className="text-xs text-slate-400">
              Try a different search or category.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((b) => (
            <BusinessCard key={b.id} business={b} />
          ))}
        </div>
      </section>

      {businesses !== null && results.length > 0 && (
        <p className="mx-auto mt-6 max-w-6xl px-4 text-center text-xs text-slate-400">
          {results.length} {results.length === 1 ? "business" : "businesses"} ·
          Tap a card to see the menu
        </p>
      )}
    </main>
  );
}
