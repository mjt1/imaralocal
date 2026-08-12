"use client";

/**
 * A 1–5 star picker/display. Interactive when `onRate` is provided (buttons),
 * otherwise a read-only row of stars — used both to collect a rating and to
 * show one back after it's been submitted.
 */
export default function StarRating({
  value,
  onRate,
  size = "md",
}: {
  value: number;
  onRate?: (rating: number) => void;
  size?: "sm" | "md" | "lg";
}) {
  const textSize =
    size === "lg" ? "text-3xl" : size === "sm" ? "text-base" : "text-2xl";
  const stars = [1, 2, 3, 4, 5];
  const readOnly = !onRate;

  return (
    <div className={`flex items-center gap-1 ${textSize}`} role={readOnly ? "img" : "radiogroup"} aria-label={readOnly ? `Rated ${value} out of 5` : "Rate your order"}>
      {stars.map((n) => {
        const filled = n <= value;
        const star = (
          <span className={filled ? "text-amber-400" : "text-slate-300"}>
            ★
          </span>
        );
        if (readOnly) {
          return <span key={n}>{star}</span>;
        }
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === value}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            onClick={() => onRate(n)}
            className="leading-none transition hover:scale-110 active:scale-95"
          >
            {star}
          </button>
        );
      })}
    </div>
  );
}
