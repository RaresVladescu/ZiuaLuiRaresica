import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";

import { ServiceWorker } from "@/components/service-worker";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  variable: "--font-bricolage",
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

const title = "ZiuaLuiRaresica — 60 de misiuni secrete";
const description =
  "Un joc de petrecere cu misiuni secrete, clasament live și skip doar dacă țipi în microfon. Fără dovezi, pe încredere.";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: title,
    template: "%s · ZiuaLuiRaresica",
  },
  description,
  applicationName: "ZiuaLuiRaresica",
  authors: [{ name: "ZiuaLuiRaresica" }],
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "ro_RO",
    url: "/",
    siteName: "ZiuaLuiRaresica",
    title,
    description,
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "ZiuaLuiRaresica — 60 de misiuni secrete",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.jpg"],
  },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "ZiuaLuiRaresica",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#07080A",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ro" className={`${inter.variable} ${bricolage.variable}`}>
      <body className="min-h-dvh bg-page font-sans text-ink antialiased">
        <a href="#main" className="skip-link">
          Sari la conținut
        </a>
        <div className="noise-layer" aria-hidden="true" />
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
