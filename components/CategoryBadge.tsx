import type { Category } from "@/lib/types";

// Each category gets its own subtle color chip so cards are scannable at a glance.
const STYLES: Record<Category, string> = {
  "Food & Groceries": "bg-emerald-100 text-emerald-700",
  "Household Essentials": "bg-sky-100 text-sky-700",
  Health: "bg-rose-100 text-rose-700",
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
