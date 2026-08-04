"use client";

import { useEffect, useState } from "react";
import seed from "@/data/businesses.json";
import type { Business } from "./types";
import { STORAGE_KEY } from "./config";

/**
 * A tiny client-side data layer.
 *
 * The seed lives in data/businesses.json (the "source of truth" a vendor can
 * hand-edit before deploy). At runtime we mirror it into localStorage so the
 * in-app Admin view can add/edit/remove businesses without a backend. Clearing
 * localStorage (or the "Reset to seed" admin button) restores the JSON seed.
 *
 * This keeps the MVP backend-free and instantly deployable, while leaving a
 * clean seam to swap in Supabase/an API later: only this file would change.
 */

const SEED = seed as Business[];

type Listener = () => void;
const listeners = new Set<Listener>();

function isBrowser() {
  return typeof window !== "undefined";
}

function read(): Business[] {
  if (!isBrowser()) return SEED;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? (parsed as Business[]) : SEED;
  } catch {
    return SEED;
  }
}

function write(list: Business[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  listeners.forEach((l) => l());
}

/* ----------------------------- Public API ------------------------------ */

export function getBusinesses(): Business[] {
  return read();
}

export function getBusiness(id: string): Business | undefined {
  return read().find((b) => b.id === id);
}

export function saveBusiness(business: Business): void {
  const list = read();
  const idx = list.findIndex((b) => b.id === business.id);
  if (idx >= 0) {
    list[idx] = business;
  } else {
    list.push(business);
  }
  write(list);
}

export function deleteBusiness(id: string): void {
  write(read().filter((b) => b.id !== id));
}

export function resetToSeed(): void {
  write(SEED);
}

/** Generates a URL-safe id from a business name, ensuring uniqueness. */
export function makeId(name: string): string {
  const base =
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "business";
  const existing = new Set(read().map((b) => b.id));
  if (!existing.has(base)) return base;
  let n = 2;
  while (existing.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

/* --------------------------- React binding ----------------------------- */

/**
 * Subscribe a component to the business list. Re-renders on any mutation and
 * on cross-tab storage events. Returns `null` until mounted to keep SSR and
 * the first client render identical (avoids hydration mismatch).
 */
export function useBusinesses(): Business[] | null {
  const [list, setList] = useState<Business[] | null>(null);

  useEffect(() => {
    const sync = () => setList(read());
    sync();

    listeners.add(sync);
    window.addEventListener("storage", sync);
    return () => {
      listeners.delete(sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return list;
}
