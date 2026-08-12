"use client";

import { useState } from "react";
import StarRating from "./StarRating";
import { setOrderRating, type OrderRecord } from "@/lib/orders";

/**
 * The rating/feedback prompt shown on a fulfilled order. Before a rating is
 * submitted it collects a 1–5 star score plus optional free-text feedback;
 * afterwards it shows a thank-you with the rating read-only. Persists via
 * setOrderRating (the orders list re-renders through its own subscription).
 */
export default function OrderFeedback({ order }: { order: OrderRecord }) {
  // Local draft rating so the stars fill in before the customer submits.
  const [draftRating, setDraftRating] = useState(order.rating ?? 0);
  const [feedback, setFeedback] = useState(order.feedback ?? "");

  const submitted = order.ratedAt != null;

  if (submitted) {
    return (
      <div className="border-t border-slate-100 bg-emerald-50/50 px-3 py-3">
        <p className="text-xs font-medium text-emerald-700">
          Thanks for your feedback! 🙏
        </p>
        <div className="mt-1.5 flex items-center gap-2">
          <StarRating value={order.rating ?? 0} size="sm" />
          {order.feedback && (
            <span className="text-xs text-slate-500">
              “{order.feedback}”
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-slate-100 bg-amber-50/40 px-3 py-3">
      <p className="text-xs font-semibold text-slate-700">
        How was your order? Rate your experience.
      </p>
      <div className="mt-2">
        <StarRating value={draftRating} onRate={setDraftRating} />
      </div>

      {draftRating > 0 && (
        <div className="mt-2 space-y-2">
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={2}
            placeholder="Tell us more (optional) — what went well, what could be better?"
            className="w-full resize-none rounded-xl border border-slate-200 bg-white p-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
          <button
            type="button"
            onClick={() => setOrderRating(order.id, draftRating, feedback)}
            className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Submit feedback
          </button>
        </div>
      )}
    </div>
  );
}
