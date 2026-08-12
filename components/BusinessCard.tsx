import Link from "next/link";
import type { Business } from "@/lib/types";
import CategoryBadge from "./CategoryBadge";
import MerchantBadge from "./MerchantBadge";
import OpenStatus from "./OpenStatus";
import FavouriteButton from "./FavouriteButton";
import ShopAvatar from "./ShopAvatar";

/**
 * Directory list item. The whole card links through to the profile; a separate
 * primary button also opens the shop so customers can browse and order. All
 * ordering flows through the shop page → cart → checkout (no direct chat).
 */
export default function BusinessCard({ business }: { business: Business }) {
  return (
    <div className="relative rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="absolute right-3 top-3 z-[1]">
        <FavouriteButton businessId={business.id} />
      </div>
      <Link href={`/business/${business.id}`} className="block">
        <div className="flex items-start gap-3">
          <ShopAvatar business={business} size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="truncate pr-8 font-semibold text-slate-900">
                {business.name}
              </h3>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <CategoryBadge category={business.category} />
              <MerchantBadge type={business.merchantType} />
              <OpenStatus hours={business.hours} />
            </div>
            <p className="mt-2 line-clamp-2 text-sm text-slate-600">
              {business.description}
            </p>
          </div>
        </div>
      </Link>

      <div className="mt-3">
        <Link
          href={`/business/${business.id}`}
          className="block w-full rounded-xl bg-brand-600 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          View shop &amp; order →
        </Link>
      </div>
    </div>
  );
}
