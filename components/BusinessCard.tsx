import Link from "next/link";
import type { Business } from "@/lib/types";
import CategoryBadge from "./CategoryBadge";
import OpenStatus from "./OpenStatus";
import WhatsAppButton from "./WhatsAppButton";
import { contactLink } from "@/lib/whatsapp";

/**
 * Directory list item. The whole card links through to the profile; the
 * WhatsApp button is a separate action (stopPropagation-free because it's a
 * sibling link, not nested inside the card link).
 */
export default function BusinessCard({ business }: { business: Business }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <Link href={`/business/${business.id}`} className="block">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-2xl">
            {business.emoji}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="truncate font-semibold text-slate-900">
                {business.name}
              </h3>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <CategoryBadge category={business.category} />
              <OpenStatus hours={business.hours} />
            </div>
            <p className="mt-2 line-clamp-2 text-sm text-slate-600">
              {business.description}
            </p>
          </div>
        </div>
      </Link>

      <div className="mt-3">
        <WhatsAppButton href={contactLink(business)} size="sm">
          Order / Contact via WhatsApp
        </WhatsAppButton>
      </div>
    </div>
  );
}
