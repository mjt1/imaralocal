import type { Metadata, Viewport } from "next";
import "./globals.css";
import { APP_NAME, APP_TAGLINE } from "@/lib/config";

export const metadata: Metadata = {
  title: `${APP_NAME} — ${APP_TAGLINE}`,
  description:
    "A mobile-first directory of neighborhood businesses. Browse local shops and order directly via WhatsApp.",
};

// Mobile-first, but allow pinch-zoom for accessibility (no maximumScale lock).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ea580c",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      {/* Full-bleed shell: headers stretch edge-to-edge and each page centers
          its own content to a comfortable max-width, so the app scales cleanly
          from phone to desktop instead of a narrow phone column on a wide screen. */}
      <body className="min-h-screen bg-slate-50 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
