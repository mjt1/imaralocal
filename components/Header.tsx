import Link from "next/link";
import { APP_NAME, APP_TAGLINE } from "@/lib/config";
import CartLink from "./CartLink";

/**
 * Sticky app header. `subtle` renders a compact back-friendly bar for inner
 * pages; the default renders the branded home header. Both stretch full-width
 * and center their contents so the layout reads well from phone to desktop.
 */
export default function Header({ subtle = false }: { subtle?: boolean }) {
  if (subtle) {
    return (
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-1 text-sm font-medium text-brand-700"
          >
            <span aria-hidden>←</span> Directory
          </Link>
          <CartLink tone="subtle" />
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-10 border-b border-brand-100 bg-gradient-to-b from-brand-600 to-brand-500 text-white">
      <div className="mx-auto flex max-w-6xl items-start justify-between gap-3 px-4 pb-4 pt-5">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            {APP_NAME}
          </h1>
          <p className="mt-0.5 text-sm text-brand-50">{APP_TAGLINE}</p>
        </div>
        <div class Name="flex shrink-0 items-center gap-2">
          <CartLink tone="brand" />
          <Link
            href="/admin"
            className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/25"
          >
            Vendor
          </Link>
          <Link
            href="/rider"
            className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/25"
          >
            Rider
          </Link>
        </div>
      </div>
    </header>
  );
}
