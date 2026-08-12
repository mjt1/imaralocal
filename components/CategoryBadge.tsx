import type { Category } from "@/lib/types";

// Each category gets its own subtle color chip so cards are scannable at a glance.
const STYLES: Record<Category, string> = {
  "Food & Groceries": "bg-emerald-100 text-emerald-700",
  Restaurants: "bg-amber-100 text-amber-700",
  "Fashion & Clothing": "bg-fuchsia-100 text-fuchsia-700",
  "Household Essentials": "bg-sky-100 text-sky-700",
  Health: "bg-rose-100 text-rose-700",
  "Beauty & Salons": "bg-pink-100 text-pink-700",
  Services: "bg-violet-100 text-violet-700",
};

export default function CategoryBadge({ category }: { category: Category }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[category]}`}
    >
      {category}
    </span>
  );
}
