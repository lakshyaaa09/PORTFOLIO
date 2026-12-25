import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Kanit, Geist_Mono } from "next/font/google";
import SilkyRibbon from "@/components/CustomCursor";
import "./globals.css";

const kanit = Kanit({
  variable: "--font-kanit",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://lakshya.studio";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Lakshya -- 3D & Web Creator",
    template: "%s | Lakshya",
  },
  description:
    "Creative portfolio of Lakshya exploring 3D design, brand identity, web development, leadership, and emerging technology.",
  applicationName: "Lakshya Portfolio",
  alternates: {
    canonical: "/",
  },
  keywords: [
    "Lakshya",
    "3D Creator",
    "Creative Portfolio",
    "Graphic Design",
    "Web Developer",
    "Brand Identity",
  ],
  openGraph: {
    type: "website",
    url: "/",
    title: "Lakshya -- 3D & Web Creator",
    description:
      "Exploring 3D design, web development, leadership, and emerging technology.",
    siteName: "Lakshya Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Lakshya -- 3D & Web Creator",
    description:
      "Exploring 3D design, web development, leadership, and emerging technology.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Lakshya",
  url: siteUrl,
  jobTitle: "3D & Creative Web Developer",
  knowsAbout: [
    "3D Design",
    "Graphic Design",
    "Web Development",
    "Brand Identity",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" className={`${kanit.variable} ${geistMono.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#0C0C0C] text-[#D7E2EA] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-[#0c0c0c] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#a3b0bb]"
        >
          Skip to main content
        </a>
        <SilkyRibbon />
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}