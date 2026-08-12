"use client";

import { useState } from "react";
import { CATEGORIES, type Business, type Category, type Product } from "@/lib/types";
import { makeId } from "@/lib/store";

/**
 * Add/Edit form for a single business. Kept deliberately simple: comma-free
 * text inputs, a products editor with add/remove rows, and a compact weekly
 * hours grid. Emits a fully-formed Business via onSave.
 */

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// A blank business used when adding.
function emptyBusiness(): Business {
  return {
    id: "",
    name: "",
    category: "Food & Groceries",
    description: "",
    whatsapp: "",
    emoji: "🏪",
    imageUrl: "",
    hours: [
      null,
      { open: "08:00", close: "18:00" },
      { open: "08:00", close: "18:00" },
      { open: "08:00", close: "18:00" },
      { open: "08:00", close: "18:00" },
      { open: "08:00", close: "18:00" },
      { open: "09:00", close: "14:00" },
    ],
    products: [{ id: "item-1", name: "", price: 0, unit: "" }],
  };
}

export default function BusinessForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Business;
  onSave: (b: Business) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Business>(initial ?? emptyBusiness());
  const isEditing = Boolean(initial);

  const update = <K extends keyof Business>(key: K, value: Business[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  /* ----- Products ----- */
  const updateProduct = (i: number, patch: Partial<Product>) =>
    setDraft((d) => {
      const products = d.products.map((p, idx) =>
        idx === i ? { ...p, ...patch } : p
      );
      return { ...d, products };
    });

  const addProduct = () =>
    setDraft((d) => ({
      ...d,
      products: [
        ...d.products,
        { id: `item-${d.products.length + 1}`, name: "", price: 0, unit: "" },
      ],
    }));

  const removeProduct = (i: number) =>
    setDraft((d) => ({ ...d, products: d.products.filter((_, idx) => idx !== i) }));

  /* ----- Hours ----- */
  const toggleDay = (i: number) =>
    setDraft((d) => {
      const hours = [...d.hours];
      hours[i] = hours[i] ? null : { open: "08:00", close: "18:00" };
      return { ...d, hours };
    });

  const updateDay = (i: number, field: "open" | "close", value: string) =>
    setDraft((d) => {
      const hours = [...d.hours];
      const cur = hours[i];
      if (cur) hours[i] = { ...cur, [field]: value };
      return { ...d, hours };
    });

  /* ----- Submit ----- */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Clean up products: drop empty rows, coerce price to a number.
    const products = draft.products
      .filter((p) => p.name.trim())
      .map((p, i) => ({
        id: p.id || `item-${i + 1}`,
        name: p.name.trim(),
        price: Number(p.price) || 0,
        unit: p.unit?.trim() || undefined,
        imageUrl: p.imageUrl?.trim() || undefined,
      }));

    const finished: Business = {
      ...draft,
      name: draft.name.trim(),
      description: draft.description.trim(),
      whatsapp: draft.whatsapp.replace(/[^0-9]/g, ""),
      emoji: draft.emoji.trim() || "🏪",
      imageUrl: draft.imageUrl?.trim() || undefined,
      products,
      // Generate a stable id from the name only when creating.
      id: draft.id || makeId(draft.name),
    };

    onSave(finished);
  };

  const field =
    "w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";
  const label = "block text-xs font-medium text-slate-500 mb-1";

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4"
    >
      <h3 className="font-semibold text-slate-900">
        {isEditing ? "Edit business" : "Add business"}
      </h3>

      <div className="grid grid-cols-[1fr_64px] gap-3">
        <div>
          <label className={label}>Business name</label>
          <input
            required
            value={draft.name}
            onChange={(e) => update("name", e.target.value)}
            className={field}
            placeholder="e.g. Mama Njeri Butchery"
          />
        </div>
        <div>
          <label className={label}>Emoji</label>
          <input
            value={draft.emoji}
            onChange={(e) => update("emoji", e.target.value)}
            className={`${field} text-center`}
            maxLength={4}
          />
        </div>
      </div>

      <div>
        <label className={label}>
          Shop logo / photo URL (optional — falls back to the emoji)
        </label>
        <div className="flex items-center gap-3">
          <input
            value={draft.imageUrl ?? ""}
            onChange={(e) => update("imageUrl", e.target.value)}
            className={field}
            placeholder="https://… or /img/my-shop.jpg"
          />
          {draft.imageUrl?.trim() ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={draft.imageUrl}
              alt="Shop preview"
              className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
            />
          ) : (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xl">
              {draft.emoji || "🏪"}
            </span>
          )}
        </div>
      </div>

      <div>
        <label className={label}>Category</label>
        <select
          value={draft.category}
          onChange={(e) => update("category", e.target.value as Category)}
          className={field}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={label}>Short description</label>
        <input
          value={draft.description}
          onChange={(e) => update("description", e.target.value)}
          className={field}
          placeholder="One line about the shop"
        />
      </div>

      <div>
        <label className={label}>
          WhatsApp number (international, digits only)
        </label>
        <input
          required
          inputMode="numeric"
          value={draft.whatsapp}
          onChange={(e) => update("whatsapp", e.target.value)}
          className={field}
          placeholder="254712345678"
        />
      </div>

      {/* ----- Merchant type + delivery ----- */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className={label}>Listing type</label>
          <select
            value={draft.merchantType ?? "shop"}
            onChange={(e) =>
              update("merchantType", e.target.value as Business["merchantType"])
            }
            className={field}
          >
            <option value="shop">Standard shop</option>
            <option value="micro">Micro-merchant (free listing)</option>
          </select>
        </div>
        <div>
          <label className={label}>Delivery</label>
          <button
            type="button"
            onClick={() => update("hasOwnDelivery", !draft.hasOwnDelivery)}
            className={`flex w-full items-center justify-between rounded-lg border p-2.5 text-sm ${
              draft.hasOwnDelivery
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            <span>
              {draft.hasOwnDelivery ? "🚚 Own delivery" : "🛵 Imara boda"}
            </span>
            <span
              className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition ${
                draft.hasOwnDelivery ? "bg-emerald-500" : "bg-slate-300"
              }`}
            >
              <span
                className={`h-4 w-4 rounded-full bg-white transition ${
                  draft.hasOwnDelivery ? "translate-x-4" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* ----- Products editor ----- */}
      <div>
        <label className={label}>Menu / products</label>
        <div className="space-y-2">
          {draft.products.map((p, i) => (
            <div key={i} className="space-y-1.5 rounded-lg border border-slate-100 p-2">
              <div className="flex gap-2">
                <input
                  value={p.name}
                  onChange={(e) => updateProduct(i, { name: e.target.value })}
                  className={`${field} flex-1`}
                  placeholder="Item"
                />
                <input
                  inputMode="numeric"
                  value={p.price || ""}
                  onChange={(e) =>
                    updateProduct(i, { price: Number(e.target.value) || 0 })
                  }
                  className={`${field} w-20`}
                  placeholder="Price"
                />
                <input
                  value={p.unit || ""}
                  onChange={(e) => updateProduct(i, { unit: e.target.value })}
                  className={`${field} w-24`}
                  placeholder="Unit"
                />
                <button
                  type="button"
                  onClick={() => removeProduct(i)}
                  aria-label="Remove item"
                  className="shrink-0 rounded-lg border border-slate-200 px-2 text-slate-400 hover:text-rose-500"
                >
                  ✕
                </button>
              </div>
              <div className="flex items-center gap-2">
                {p.imageUrl?.trim() ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.imageUrl}
                    alt=""
                    className="h-8 w-8 shrink-0 rounded-md border border-slate-200 object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-dashed border-slate-200 bg-slate-50 text-[10px] text-slate-300">
                    IMG
                  </span>
                )}
                <input
                  value={p.imageUrl ?? ""}
                  onChange={(e) => updateProduct(i, { imageUrl: e.target.value })}
                  className={`${field} flex-1`}
                  placeholder="Photo URL (optional)"
                />
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addProduct}
          className="mt-2 text-sm font-medium text-brand-700"
        >
          + Add item
        </button>
      </div>

      {/* ----- Hours grid ----- */}
      <div>
        <label className={label}>Operating hours</label>
        <div className="space-y-1.5">
          {DAYS.map((d, i) => {
            const h = draft.hours[i];
            return (
              <div key={d} className="flex items-center gap-2 text-sm">
                <button
                  type="button"
                  onClick={() => toggleDay(i)}
                  className={`w-14 rounded-lg border px-2 py-1.5 text-xs font-medium ${
                    h
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-slate-50 text-slate-400"
                  }`}
                >
                  {d}
                </button>
                {h ? (
                  <>
                    <input
                      type="time"
                      value={h.open}
                      onChange={(e) => updateDay(i, "open", e.target.value)}
                      className="rounded-lg border border-slate-200 p-1.5 text-xs"
                    />
                    <span className="text-slate-400">–</span>
                    <input
                      type="time"
                      value={h.close}
                      onChange={(e) => updateDay(i, "close", e.target.value)}
                      className="rounded-lg border border-slate-200 p-1.5 text-xs"
                    />
                  </>
                ) : (
                  <span className="text-xs text-slate-400">Closed</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ----- Actions ----- */}
      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          className="flex-1 rounded-xl bg-brand-600 py-2.5 font-semibold text-white hover:bg-brand-700"
        >
          {isEditing ? "Save changes" : "Add business"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-200 px-4 py-2.5 font-medium text-slate-600"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
