import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { PageTransitions } from "./components/page-transitions";
import { themeScript } from "./components/theme-script";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false, // only code in essays uses it
});

const SITE_URL = "https://mannymcgrail.com";
const OG_DESCRIPTION =
  "I build machine learning tools and study what models actually understand. In English and French.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Manny McGrail — AI · Math · Systems",
  description:
    "Emmanuel (Manny) McGrail studies computer science and data science at Pitt, builds machine learning tools, and co-founded OpenForge. In English and French.",
  keywords: [
    "Manny McGrail",
    "Emmanuel McGrail",
    "AI research",
    "machine learning",
    "data science",
    "University of Pittsburgh",
    "ENSEA",
    "OpenForge",
  ],
  authors: [{ name: "Manny McGrail" }],
  alternates: {
    types: { "application/rss+xml": [{ url: "/feed.xml", title: "Manny McGrail — Notebook" }] },
  },
  openGraph: {
    title: "Manny McGrail — AI · Math · Systems",
    description: OG_DESCRIPTION,
    type: "website",
    url: SITE_URL,
    siteName: "Manny McGrail",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Manny McGrail builds machine learning tools and studies what models actually understand." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Manny McGrail — AI · Math · Systems",
    description: OG_DESCRIPTION,
    images: ["/og.png"],
  },
};

// Browser UI (mobile address bar) matches the default dark theme.
export const viewport: Viewport = { themeColor: "#0c1316" };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: the theme script sets data-theme on <html>
    // before React hydrates, so that one attribute differs from the server.
    <html lang="en" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`} data-theme="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <PageTransitions />
        {children}
      </body>
    </html>
  );
}
