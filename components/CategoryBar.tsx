"use client";

import { CATEGORIES } from "@/lib/types";

export type Filter = "All" | (typeof CATEGORIES)[number];

const OPTIONS: Filter[] = ["All", ...CATEGORIES];

/**
 * Horizontally-scrollable category filter bar. Mobile-first: overflows into a
 * swipeable strip rather than wrapping.
 */
export default function CategoryBar({
  active,
  onChange,
}: {
  active: Filter;
  onChange: (f: Filter) => void;
}) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-3">
      {OPTIONS.map((opt) => {
        const isActive = opt === active;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
              isActive
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
