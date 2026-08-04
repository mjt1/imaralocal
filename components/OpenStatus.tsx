"use client";

import { useEffect, useState } from "react";
import type { OperatingHours } from "@/lib/types";
import { getOpenState } from "@/lib/hours";

/**
 * Live Open/Closed pill. Computed on the client (after mount) so the label
 * always reflects the visitor's current local time, and re-checks every minute.
 */
export default function OpenStatus({
  hours,
  showLabel = true,
}: {
  hours: OperatingHours;
  showLabel?: boolean;
}) {
  const [, setTick] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const id = setInterval(() => setTick((t) => t + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  // Render a neutral placeholder on the server / first paint to avoid mismatch.
  if (!mounted) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
        <span className="h-2 w-2 rounded-full bg-slate-300" />
        …
      </span>
    );
  }

  const state = getOpenState(hours);
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
        state.isOpen ? "text-emerald-600" : "text-slate-500"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          state.isOpen ? "bg-emerald-500" : "bg-slate-400"
        }`}
      />
      {showLabel ? state.label : state.isOpen ? "Open" : "Closed"}
    </span>
  );
}
