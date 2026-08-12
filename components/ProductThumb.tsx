import type { Product } from "@/lib/types";

/**
 * Thumbnail for a single product/goods line. Shows the item's photo when
 * `imageUrl` is set, otherwise a neutral placeholder tile with a small picture
 * glyph — so a menu reads cleanly whether or not the vendor has added photos.
 */

const SIZES = {
  sm: "h-10 w-10 rounded-lg",
  md: "h-12 w-12 rounded-lg",
} as const;

export default function ProductThumb({
  product,
  size = "sm",
  className = "",
}: {
  product: Pick<Product, "name" | "imageUrl">;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const box = SIZES[size];

  if (product.imageUrl) {
    return (
      <img
        src={product.imageUrl}
        alt={product.name}
        loading="lazy"
        className={`shrink-0 border border-slate-200 bg-slate-100 object-cover ${box} ${className}`}
      />
    );
  }

  return (
    <div
      aria-hidden
      className={`flex shrink-0 items-center justify-center border border-dashed border-slate-200 bg-slate-50 text-slate-300 ${box} ${className}`}
    >
      {/* Simple image-placeholder glyph. */}
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="8.5" cy="9" r="1.5" fill="currentColor" />
        <path d="M21 16l-5-4-4 3-2-1.5L3 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
