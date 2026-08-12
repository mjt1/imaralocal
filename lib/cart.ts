"use client";

import { useEffect, useState } from "react";
import type { CartItem, Product } from "./types";
import { CART_STORAGE_KEY } from "./config";

/**
 * The cross-vendor shopping cart.
 *
 * Unlike the original single-shop OrderBuilder, this holds items from *many*
 * vendors at once during one browsing session. Each line records the vendor it
 * belongs to (`businessId`) so checkout can split the cart back apart per shop.
 *
 * Persisted to localStorage so the cart survives navigation and refreshes.
 * Mirrors the tiny pub/sub pattern in store.ts: mutations notify subscribers,
 * and `storage` events keep other tabs in sync. Swap these read/write funcs for
 * a backend later without touching the UI.
 */

type Listener = () => void;
const listeners = new Set<Listener>();

function isBrowser() {
  return typeof window !== "undefined";
}

function read(): CartItem[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

function write(items: CartItem[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  listeners.forEach((l) => l());
}

/* ----------------------------- Public API ------------------------------ */

export function getCart(): CartItem[] {
  return read();
}

/** Total number of individual units across all vendors (for the cart badge). */
export function cartCount(items: CartItem[] = read()): number {
  return items.reduce((n, i) => n + i.quantity, 0);
}

/** How many distinct vendors are represented in the cart. */
export function cartVendorCount(items: CartItem[] = read()): number {
  return new Set(items.map((i) => i.businessId)).size;
}

/** Current quantity of one product from one vendor (0 if absent). */
export function getQuantity(businessId: string, productId: string): number {
  const line = read().find(
    (i) => i.businessId === businessId && i.product.id === productId
  );
  return line?.quantity ?? 0;
}

/**
 * Set the exact quantity of a product from a vendor. `quantity <= 0` removes
 * the line. We store a snapshot of the product (name/price/unit) so the cart
 * renders standalone; checkout re-resolves against live vendor data so a price
 * edit in admin is always honored.
 */
export function setQuantity(
  businessId: string,
  product: Product,
  quantity: number
): void {
  const items = read();
  const idx = items.findIndex(
    (i) => i.businessId === businessId && i.product.id === product.id
  );

  if (quantity <= 0) {
    if (idx >= 0) {
      items.splice(idx, 1);
      write(items);
    }
    return;
  }

  if (idx >= 0) {
    items[idx] = { ...items[idx], product, quantity };
  } else {
    items.push({ businessId, product, quantity });
  }
  write(items);
}

/** Convenience: bump a product's quantity by `delta` (can be negative). */
export function addToCart(
  businessId: string,
  product: Product,
  delta = 1
): void {
  const current = getQuantity(businessId, product.id);
  setQuantity(businessId, product, current + delta);
}

/** Remove every line belonging to one vendor (used after that vendor is dispatched). */
export function removeVendor(businessId: string): void {
  write(read().filter((i) => i.businessId !== businessId));
}

/** Empty the whole cart. */
export function clearCart(): void {
  write([]);
}

/* --------------------------- React binding ----------------------------- */

/**
 * Subscribe a component to the cart. Returns `null` until mounted to keep SSR
 * and the first client render identical (avoids hydration mismatch) — callers
 * treat `null` as "loading".
 */
export function useCart(): CartItem[] | null {
  const [items, setItems] = useState<CartItem[] | null>(null);

  useEffect(() => {
    const sync = () => setItems(read());
    sync();

    listeners.add(sync);
    window.addEventListener("storage", sync);
    return () => {
      listeners.delete(sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return items;
}
