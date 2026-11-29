import type { Metadata, Viewport } from "next";

import { SITE } from "@/lib/site";

import "./globals.css";

export const metadata: Metadata = {
  // Absolute URLs for Open Graph images; falls back to localhost in development.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: `${SITE.name} – Digital Business Cards`, template: `%s` },
  description: "Share your business card with a QR code. Save other people’s cards in one tap.",
  applicationName: SITE.name,
  appleWebApp: { title: SITE.name },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-US">
      <body>{children}</body>
    </html>
  );
}
