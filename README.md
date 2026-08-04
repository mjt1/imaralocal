# Imara Local Street 🏪

A mobile-first digital directory and **WhatsApp ordering hub** for a local neighborhood. Residents browse local shops (butcheries, grocers, hardware, water vendors, chemists, services), open a shop's menu, build an order, and send it straight to the business owner on WhatsApp — no cart, no checkout, no payment gateway.

Built with **Next.js 14 (App Router) + React + TypeScript + Tailwind CSS**. Backend-free: data is seeded from a JSON file and edited live via a password-protected admin view (persisted to the browser's `localStorage`). Deploys to Vercel in one click.

---

## ✨ Features

- **Mobile-first UI** capped to a phone-width column, sticky header, momentum-scroll category bar.
- **Category filter bar** — All, Food & Groceries, Household Essentials, Health, Services.
- **Instant search** across business name, description, and product names.
- **Business cards** — name, colored category badge, description, live **Open/Closed** status (computed from weekly hours in the visitor's local time), and a WhatsApp button.
- **Business profile** — full menu with prices/units, expandable weekly hours.
- **WhatsApp Order Generator** — set quantities, add name + delivery address + note, and "Send Order" opens a WhatsApp chat pre-filled with an itemized, totaled message addressed to that specific shop.
- **Admin / vendor view** (`/admin`, password-gated) — add, edit, and remove businesses (including menu and hours) with no database tooling. One-click **reset to seed**.

---

## 🚀 Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Build for production:

```bash
npm run build
npm start
```

---

## 🗂️ Project structure

```
app/
  layout.tsx              Root layout, metadata, mobile viewport, phone-width shell
  globals.css             Tailwind layers + scrollbar/scroll helpers
  page.tsx                Home directory (search + category filter + card list)
  business/[id]/page.tsx  Business profile + order builder
  admin/page.tsx          Password-gated vendor onboarding / CRUD
components/
  Header.tsx              Branded home header + subtle inner-page header
  SearchBar.tsx           Free-text search input
  CategoryBar.tsx         Horizontal category filter chips
  CategoryBadge.tsx       Colored per-category chip
  OpenStatus.tsx          Live Open/Closed pill (re-checks each minute)
  BusinessCard.tsx        Directory list item
  WhatsAppButton.tsx      Reusable WhatsApp CTA (with icon)
  OrderBuilder.tsx        The WhatsApp order generator (quantities + details)
  BusinessForm.tsx        Add/edit form (details, products, hours)
lib/
  config.ts               App name, currency, admin password, storage key
  types.ts                Domain types + category list
  hours.ts                Open/Closed computation + weekly schedule
  whatsapp.ts             Price formatting, message builder, wa.me links
  store.ts                localStorage-backed CRUD + useBusinesses() hook
data/
  businesses.json         Seed data — the source of truth to hand-edit
```

---

## ✏️ Adding / editing businesses

Two ways, pick whichever fits:

1. **Live, in the app (fastest):** go to `/admin`, enter the password, and use the Add/Edit forms. Changes save to the current browser only.
2. **Permanent seed:** edit `data/businesses.json` and redeploy. Use **Reset to seed** in admin to discard local changes and reload the JSON.

> The `store.ts` module is the only place that knows about persistence. To graduate from `localStorage` to a real backend (e.g. Supabase or an API), swap the read/write functions there — the UI is untouched.

### WhatsApp numbers

Store numbers in **full international format, digits only** (no `+`, no spaces), e.g. `254712345678`. The order links use `https://wa.me/<number>?text=...`.

### Currency

Set the currency label once in `lib/config.ts` (`CURRENCY`), e.g. `"KSh"`, `"$"`, `"₦"`.

---

## 🔐 Admin password

Default password is `imara2026` (see `lib/config.ts`). Override it without touching code via an environment variable:

```
NEXT_PUBLIC_ADMIN_PASSWORD=your-strong-password
```

> **Security note:** this is a *client-side* gate suitable for an MVP — the check runs in the browser, so treat it as a convenience lock, not real security. Anyone determined can read a `NEXT_PUBLIC_` value from the shipped bundle. Before handling sensitive vendor data, move business management behind a real server-side auth layer (and move the data off `localStorage` into a backend).

---

## ▲ Deploy to Vercel

1. Push this folder to a Git repository.
2. Import the repo at [vercel.com/new](https://vercel.com/new) — Vercel auto-detects Next.js.
3. (Optional) add `NEXT_PUBLIC_ADMIN_PASSWORD` under Project → Settings → Environment Variables.
4. Deploy. That's it.

---

## 🧭 Roadmap seams (intentionally left simple)

- Swap `localStorage` for Supabase/Postgres in `lib/store.ts`.
- Real vendor auth + per-vendor dashboards.
- Optional delivery-fee / distance logic.
- Photos per product (currently emoji-only for speed).
