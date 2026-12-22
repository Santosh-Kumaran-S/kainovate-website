import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource-variable/inter";
import "./globals.css";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "KAINOVATE — Venture building & digital product development", template: "%s" },
  description:
    "KAINOVATE transforms ideas into thoughtfully designed and developed digital products — from ideation and design to development, deployment and venture building.",
  applicationName: "KAINOVATE",
  openGraph: { siteName: "KAINOVATE", type: "website", locale: "en" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#BFC2C1",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-mist text-graphite antialiased">{children}</body>
    </html>
  );
}
