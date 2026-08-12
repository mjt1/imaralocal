"use client";

import { useEffect, useState } from "react";
import type { CartItem } from "./types";
import type { OrderDetails } from "./whatsapp";
import { ORDERS_STORAGE_KEY } from "./config";

/**
 * A lightweight record of a placed order, kept so the transaction (and its
 * M-Pesa confirmation code) can be tracked after checkout. Persisted to
 * localStorage — the same backend-free seam as the cart and business store; a
 * real deployment would POST these to an API instead.
 */
/**
 * Lifecycle of a placed order. Starts at "processing" the moment payment is
 * confirmed; the vendor/platform advances it from the vendor dashboard.
 */
export type OrderStatus = "processing" | "confirmed" | "ready" | "fulfilled";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  processing: "Being processed",
  confirmed: "Confirmed by shop",
  ready: "Ready / out for delivery",
  fulfilled: "Fulfilled",
};

export interface OrderRecord {
  /** Client-generated order id (see makeOrderId). Stable, globally unique. */
  id: string;
  /**
   * Short, human-friendly order number (e.g. "IMR-4F9K2A") the customer quotes
   * to support to track or retrieve the order if anything fails. Derived
   * deterministically from `id` (see makeOrderRef).
   */
  ref: string;
  /** ISO timestamp of when the order was placed. */
  placedAt: string;
  /** The M-Pesa confirmation code the customer paid with. */
  mpesaCode: string;
  /** Grand total charged (items + delivery + platform fee). */
  total: number;
  /** Customer + delivery details captured at checkout. */
  details: OrderDetails;
  /** Snapshot of the cart lines at the moment of checkout. */
  items: CartItem[];
  /** Ids of the vendors the order was split across. */
  vendorIds: string[];
  /** Where the order is in its lifecycle. Absent === "processing". */
  status?: OrderStatus;
  /** Customer's 1–5 star rating, once the order is fulfilled & rated. */
  rating?: number;
  /** Optional free-text feedback left with the rating. */
  feedback?: string;
  /** ISO timestamp of when the rating/feedback was submitted. */
  ratedAt?: string;
}

type Listener = () => void;
const listeners = new Set<Listener>();

function isBrowser() {
  return typeof window !== "undefined";
}

function read(): OrderRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

function write(orders: OrderRecord[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  listeners.forEach((l) => l());
}

/**
 * Order id derived from the M-Pesa code + timestamp so it's stable and
 * traceable without a random source (avoids SSR hydration concerns).
 */
export function makeOrderId(mpesaCode: string, placedAt: string): string {
  return `ORD-${mpesaCode}-${placedAt.replace(/[^0-9]/g, "").slice(0, 14)}`;
}

/**
 * A short, human-friendly order number ("IMR-4F9K2A") derived deterministically
 * from the full order id via a small string hash. Short enough to read out over
 * the phone to support, stable so the same order always resolves to the same
 * number — the key a customer quotes to track or retrieve a failed order.
 */
export function makeOrderRef(id: string): string {
  // FNV-1a-style 32-bit hash → base36, upper-cased and padded to 6 chars.
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  const code = (h >>> 0).toString(36).toUpperCase().padStart(6, "0").slice(-6);
  return `IMR-${code}`;
}

/** Persist a placed order (newest first) and return the saved record. */
export function recordOrder(
  input: Omit<OrderRecord, "id" | "ref" | "placedAt" | "status"> & {
    placedAt?: string;
    status?: OrderStatus;
  }
): OrderRecord {
  const placedAt = input.placedAt ?? new Date().toISOString();
  const id = makeOrderId(input.mpesaCode, placedAt);
  const record: OrderRecord = {
    ...input,
    placedAt,
    status: input.status ?? "processing",
    id,
    ref: makeOrderRef(id),
  };
  write([record, ...read()]);
  return record;
}

export function getOrders(): OrderRecord[] {
  return read();
}

/** Advance (or set) an order's lifecycle status. */
export function setOrderStatus(id: string, status: OrderStatus): void {
  const list = read();
  const idx = list.findIndex((o) => o.id === id);
  if (idx < 0) return;
  list[idx] = { ...list[idx], status };
  write(list);
}

/**
 * Record the customer's rating (1–5) + optional feedback for a fulfilled order.
 * Stamps `ratedAt` so the UI can switch from "please rate" to a thank-you.
 */
export function setOrderRating(
  id: string,
  rating: number,
  feedback?: string
): void {
  const list = read();
  const idx = list.findIndex((o) => o.id === id);
  if (idx < 0) return;
  list[idx] = {
    ...list[idx],
    rating,
    feedback: feedback?.trim() || undefined,
    ratedAt: new Date().toISOString(),
  };
  write(list);
}

/** Subscribe a component to placed orders. `null` until mounted (SSR-safe). */
export function useOrders(): OrderRecord[] | null {
  const [orders, setOrders] = useState<OrderRecord[] | null>(null);

  useEffect(() => {
    const sync = () => setOrders(read());
    sync();
    listeners.add(sync);
    window.addEventListener("storage", sync);
    return () => {
      listeners.delete(sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return orders;
}
