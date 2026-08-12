"use client";

import { useFavourites, toggleFavourite } from "@/lib/favourites";

/**
 * Heart toggle to bookmark a business. Two variants:
 *  - "icon": a floating circular heart (used on directory cards)
 *  - "chip": a labelled pill button (used on the business profile)
 *
 * Reads live favourite state via the shared store so every instance stays in
 * sync. Renders an inert placeholder until favourites hydrate (SSR-safe).
 */
export default function FavouriteButton({
  businessId,
  variant = "icon",
}: {
  businessId: string;
  variant?: "icon" | "chip";
}) {
  const favourites = useFavourites();
  const active = favourites?.includes(businessId) ?? false;

  const onToggle = (e: React.MouseEvent) => {
    // On cards the button sits inside a Link — don't navigate when hearting.
    e.preventDefault();
    e.stopPropagation();
    toggleFavourite(businessId);
  };

  const label = active ? "Remove from favourites" : "Save to favourites";

  if (variant === "chip") {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={active}
        aria-label={label}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition ${
          active
            ? "border-rose-200 bg-rose-50 text-rose-600"
            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
        }`}
      >
        <span aria-hidden>{active ? "♥" : "♡"}</span>
        {active ? "Saved" : "Save"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      aria-label={label}
      className={`flex h-9 w-9 items-center justify-center rounded-full text-lg shadow-sm ring-1 transition ${
        active
          ? "bg-rose-50 text-rose-500 ring-rose-200"
          : "bg-white/90 text-slate-400 ring-slate-200 hover:text-rose-400"
      }`}
    >
      <span aria-hidden>{active ? "♥" : "♡"}</span>
    </button>
  );
}
