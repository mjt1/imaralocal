"use client";

import { useEffect, useState } from "react";
import { FAVOURITES_STORAGE_KEY } from "./config";

/**
 * Bookmarked / favourite businesses, stored as a list of business ids in
 * localStorage — the same backend-free seam as the cart and business store.
 * A tiny pub/sub keeps every mounted heart button and the /favourites page in
 * sync (including across tabs via the `storage` event).
 */

type Listener = () => void;
const listeners = new Set<Listener>();

function isBrowser() {
  return typeof window !== "undefined";
}

function read(): string[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(FAVOURITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

function write(ids: string[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(ids));
  listeners.forEach((l) => l());
}

export function getFavourites(): string[] {
  return read();
}

export function isFavourite(id: string): boolean {
  return read().includes(id);
}

/** Add or remove a business from favourites; returns the new state. */
export function toggleFavourite(id: string): boolean {
  const ids = read();
  if (ids.includes(id)) {
    write(ids.filter((x) => x !== id));
    return false;
  }
  write([id, ...ids]);
  return true;
}

/** Subscribe to the favourites list. `null` until mounted (SSR-safe). */
export function useFavourites(): string[] | null {
  const [ids, setIds] = useState<string[] | null>(null);

  useEffect(() => {
    const sync = () => setIds(read());
    sync();
    listeners.add(sync);
    window.addEventListener("storage", sync);
    return () => {
      listeners.delete(sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return ids;
}
