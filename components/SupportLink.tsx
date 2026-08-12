"use client";

import {
  APP_NAME,
  SUPPORT_HOURS,
  SUPPORT_PHONE,
  SUPPORT_WHATSAPP,
} from "@/lib/config";
import { whatsappLink } from "@/lib/whatsapp";

/**
 * Customer support / help line. Shown wherever a customer might get stuck — the
 * order-success screen and the orders list. When an order reference is passed
 * it's woven into the pre-filled WhatsApp message and shown as the number to
 * quote, so support can look the (possibly failed) order up immediately.
 */

/** Builds the wa.me link to the support desk, optionally pre-quoting an order ref. */
function supportWhatsappHref(ref?: string): string {
  const intro = ref
    ? `Hi ${APP_NAME} support, I need help with my order ${ref}.`
    : `Hi ${APP_NAME} support, I need some help.`;
  return whatsappLink(SUPPORT_WHATSAPP, intro);
}

/** tel: href — strip spaces/formatting to a dialable string. */
function telHref(): string {
  return `tel:${SUPPORT_PHONE.replace(/[^0-9+]/g, "")}`;
}

/** A full support card: heading, hours, and both contact buttons. */
export function SupportCard({ orderRef }: { orderRef?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-2">
        <span className="text-lg" aria-hidden>
          🎧
        </span>
        <h2 className="text-sm font-semibold text-slate-900">Need help?</h2>
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Something wrong with an order? Our support team can track it down
        {orderRef ? (
          <>
            {" "}
            — just quote{" "}
            <span className="font-semibold text-slate-700">{orderRef}</span>.
          </>
        ) : (
          <> — have your order number ready.</>
        )}
      </p>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <a
          href={supportWhatsappHref(orderRef)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-whatsapp px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-whatsapp-dark"
        >
          💬 Chat on WhatsApp
        </a>
        <a
          href={telHref()}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
        >
          📞 {SUPPORT_PHONE}
        </a>
      </div>

      <p className="mt-2 text-center text-[11px] text-slate-400">
        {SUPPORT_HOURS}
      </p>
    </div>
  );
}

/** A compact inline "Get help" link — for tight spots like an order card footer. */
export function SupportLink({ orderRef }: { orderRef?: string }) {
  return (
    <a
      href={supportWhatsappHref(orderRef)}
      target="_blank"
      rel="noopener noreferrer"
      className="text-xs font-medium text-brand-700 hover:text-brand-800"
    >
      Need help with this order?
    </a>
  );
}
