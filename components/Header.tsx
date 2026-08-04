import Link from "next/link";
import { APP_NAME, APP_TAGLINE } from "@/lib/config";

/**
 * Sticky app header. `subtle` renders a compact back-friendly bar for inner
 * pages; the default renders the branded home header with the admin link.
 */
export default function Header({ subtle = false }: { subtle?: boolean }) {
  if (subtle) {
    return (
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur">
        <Link
          href="/"
          className="flex items-center gap-1 text-sm font-medium text-brand-700"
        >
          <span aria-hidden>←</span> Directory
        </Link>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-10 border-b border-brand-100 bg-gradient-to-b from-brand-600 to-brand-500 px-4 pb-4 pt-5 text-white">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">{APP_NAME}</h1>
          <p className="mt-0.5 text-sm text-brand-50">{APP_TAGLINE}</p>
        </div>
        <Link
          href="/admin"
          className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/25"
        >
          Vendor
        </Link>
      </div>
    </header>
  );
}
