import type { MerchantType } from "@/lib/types";

/**
 * Micro-merchant marker.
 *
 * This badge used to render a public "🌸 Local hero · free listing" chip on
 * micro-merchant shops (Mama Mboga, Mama Fua, ...). That public "free listing"
 * label has been removed by request — micro-merchants now look like any other
 * shop in the directory. The `merchantType` data is deliberately kept on the
 * business (it still drives the free-listing economics internally), so the badge
 * can be re-introduced later by restoring the markup below.
 */
export default function MerchantBadge(_props: { type?: MerchantType }) {
  return null;
}
