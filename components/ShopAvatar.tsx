import type { Business } from "@/lib/types";

/**
 * The shop's avatar: its logo/storefront photo when `imageUrl` is set, otherwise
 * a branded tile showing the emoji glyph as a friendly placeholder. This lets
 * vendors upgrade from an emoji to a real logo without any layout change, and
 * keeps the directory fully functional image-free.
 */

const SIZES = {
  sm: "h-11 w-11 rounded-xl text-2xl",
  md: "h-12 w-12 rounded-xl text-2xl",
  lg: "h-16 w-16 rounded-2xl text-3xl",
} as const;

export default function ShopAvatar({
  business,
  size = "md",
  className = "",
}: {
  business: Pick<Business, "name" | "emoji" | "imageUrl">;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const box = SIZES[size];

  if (business.imageUrl) {
    return (
      // Plain <img> (not next/image) keeps remote/local URLs config-free for the
      // backend-less MVP; object-cover crops any aspect ratio into the tile.
      <img
        src={business.imageUrl}
        alt={`${business.name} logo`}
        loading="lazy"
        className={`shrink-0 border border-slate-200 bg-slate-100 object-cover ${box} ${className}`}
      />
    );
  }

  return (
    <div
      aria-hidden
      className={`flex shrink-0 items-center justify-center bg-brand-50 ${box} ${className}`}
    >
      {business.emoji}
    </div>
  );
}
