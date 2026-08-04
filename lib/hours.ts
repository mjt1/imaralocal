import type { Business, OperatingHours } from "./types";

/**
 * Time helpers for computing Open / Closed status from a business's weekly hours.
 * All comparisons are done in the visitor's local time — appropriate for a
 * single-neighborhood directory where shop and customer share a timezone.
 */

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export interface OpenState {
  isOpen: boolean;
  /** Human label, e.g. "Open · closes 20:00" or "Closed · opens Mon 07:00". */
  label: string;
}

/** Returns the current open/closed state and a short human-readable label. */
export function getOpenState(hours: OperatingHours, now: Date = new Date()): OpenState {
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const today = hours[day];

  if (today && mins >= toMinutes(today.open) && mins < toMinutes(today.close)) {
    return { isOpen: true, label: `Open · closes ${today.close}` };
  }

  // If it's before today's opening time, surface that.
  if (today && mins < toMinutes(today.open)) {
    return { isOpen: false, label: `Closed · opens ${today.open}` };
  }

  // Otherwise find the next day that has hours (wrap around the week).
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    const h = hours[d];
    if (h) {
      const when = i === 1 ? "tomorrow" : DAY_LABELS[d];
      return { isOpen: false, label: `Closed · opens ${when} ${h.open}` };
    }
  }

  return { isOpen: false, label: "Closed" };
}

/** Full weekly schedule as label rows for the profile page. */
export function weeklySchedule(business: Business): { day: string; text: string }[] {
  return business.hours.map((h, i) => ({
    day: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][i],
    text: h ? `${h.open} – ${h.close}` : "Closed",
  }));
}
