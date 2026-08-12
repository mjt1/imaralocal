"use client";

import { useState } from "react";
import Header from "@/components/Header";
import BusinessForm from "@/components/BusinessForm";
import CategoryBadge from "@/components/CategoryBadge";
import ShopAvatar from "@/components/ShopAvatar";
import { ADMIN_PASSWORD } from "@/lib/config";
import {
  useBusinesses,
  saveBusiness,
  deleteBusiness,
  resetToSeed,
} from "@/lib/store";
import type { Business } from "@/lib/types";

export default function AdminPage() {
  const businesses = useBusinesses();
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);

  // `null` = closed form, "new" = adding, a Business = editing that one.
  const [editing, setEditing] = useState<Business | "new" | null>(null);

  /* ---------------- Password gate ---------------- */
  if (!authed) {
    return (
      <main>
        <Header subtle />
        <div className="px-4 pt-16">
          <div className="mx-auto max-w-xs rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <p className="text-3xl">🔐</p>
            <h1 className="mt-2 font-bold text-slate-900">Vendor / Admin</h1>
            <p className="mt-1 text-sm text-slate-500">
              Enter the password to manage the directory.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (pw === ADMIN_PASSWORD) {
                  setAuthed(true);
                  setError(false);
                } else {
                  setError(true);
                }
              }}
              className="mt-4 space-y-2"
            >
              <input
                type="password"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                placeholder="Password"
                autoFocus
                className="w-full rounded-xl border border-slate-200 p-3 text-center text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
              {error && (
                <p className="text-xs text-rose-500">Incorrect password.</p>
              )}
              <button
                type="submit"
                className="w-full rounded-xl bg-brand-600 py-2.5 font-semibold text-white hover:bg-brand-700"
              >
                Unlock
              </button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  /* ---------------- Authenticated admin ---------------- */
  const handleSave = (b: Business) => {
    saveBusiness(b);
    setEditing(null);
  };

  const handleDelete = (b: Business) => {
    if (confirm(`Remove "${b.name}" from the directory?`)) {
      deleteBusiness(b.id);
    }
  };

  const handleReset = () => {
    if (
      confirm(
        "Reset the directory to the original seed data? This discards all local changes."
      )
    ) {
      resetToSeed();
      setEditing(null);
    }
  };

  return (
    <main className="pb-10">
      <Header subtle />

      <div className="mx-auto max-w-2xl">
        <div className="px-4 pt-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-slate-900">Manage directory</h1>
          {editing === null && (
            <button
              onClick={() => setEditing("new")}
              className="rounded-xl bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              + Add
            </button>
          )}
        </div>

        <p className="mt-1 text-xs text-slate-400">
          Changes are saved in this browser (localStorage). For a permanent seed,
          edit <code className="text-slate-500">data/businesses.json</code> and
          redeploy.
        </p>
      </div>

      {/* Add / edit form */}
      {editing !== null && (
        <div className="mt-4 px-4">
          <BusinessForm
            initial={editing === "new" ? undefined : editing}
            onSave={handleSave}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}

      {/* Business list with edit/remove */}
      {editing === null && (
        <>
          <ul className="mt-4 space-y-2 px-4">
            {businesses?.map((b) => (
              <li
                key={b.id}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
              >
                <ShopAvatar business={b} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900">{b.name}</p>
                  <div className="mt-0.5">
                    <CategoryBadge category={b.category} />
                  </div>
                </div>
                <button
                  onClick={() => setEditing(b)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(b)}
                  className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-6 px-4">
            <button
              onClick={handleReset}
              className="w-full rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-500"
            >
              ↺ Reset to seed data
            </button>
          </div>
        </>
      )}
      </div>
    </main>
  );
}
