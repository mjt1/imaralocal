import type { Metadata, Viewport } from "next";
import "./globals.css";
import { APP_NAME, APP_TAGLINE } from "@/lib/config";

export const metadata: Metadata = {
  title: `${APP_NAME} — ${APP_TAGLINE}`,
  description:
    "A mobile-first directory of neighborhood businesses. Browse local shops and order directly via WhatsApp.",
};

// Mobile-first: lock the layout to the device width for a native app feel.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#ea580c",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        {/* App is centered and capped so it looks intentional on desktop too. */}
        <div className="mx-auto max-w-md min-h-screen bg-slate-50 shadow-sm">
          {children}
        </div>
      </body>
    </html>
  );
}
