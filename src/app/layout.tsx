import { existsSync } from "node:fs";
import path from "node:path";
import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Inter } from "next/font/google";
import "./globals.css";
import { SiteShell } from "@/components/SiteShell";
import { RealAssetsProvider } from "@/components/RealAssetsContext";

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bodoni",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SURPRISE Coffee — Refresh Your Senses",
  description:
    "Surprise was created for people who love coffee in its many blends and brewing styles.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F7F1E6",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hasRealPouch = existsSync(
    path.join(process.cwd(), "public", "real", "pouch.png")
  );

  return (
    <html lang="en" className={`${bodoniModa.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-cream text-coffee antialiased selection:bg-gold/30 selection:text-coffee">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <RealAssetsProvider hasRealPouch={hasRealPouch}>
          <SiteShell>{children}</SiteShell>
        </RealAssetsProvider>
      </body>
    </html>
  );
}
