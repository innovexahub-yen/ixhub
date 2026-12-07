import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingContact } from "@/components/layout/FloatingContact";
import { MotionProvider } from "@/components/motion/MotionPrimitives";
import { AnalyticsScripts } from "@/components/analytics/AnalyticsTracker";
import { StructuredData } from "@/components/seo/StructuredData";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.domain),
  title: {
    default: `${siteConfig.brandName} | ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.brandName}`,
  },
  description:
    "Innovexa Hub is a career education and talent development ecosystem in Hosur, Tamil Nadu connecting practical learning, internships, mentorship, and employer opportunities across India.",
  keywords: [
    "Innovexa Hub",
    "IXHUB",
    "career-focused education India",
    "industry-ready skills",
    "internship programmes Tamil Nadu",
    "career guidance and mentorship",
    "job-oriented courses Hosur",
    "college training partnerships",
    "corporate talent development",
    "recruitment partnerships India",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/brand/ixhub-mark.png",
    apple: "/brand/ixhub-mark.png",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteConfig.domain,
    siteName: siteConfig.brandName,
    title: `${siteConfig.brandName} — ${siteConfig.heroHeadline}`,
    description: siteConfig.heroDescription,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Innovexa Hub — Bridging the gap between education and employment",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.brandName} — ${siteConfig.heroHeadline}`,
    description: siteConfig.heroDescription,
    images: ["/opengraph-image"],
  },
  verification: siteConfig.analytics.googleSiteVerification
    ? {
        google: siteConfig.analytics.googleSiteVerification,
      }
    : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${spaceGrotesk.variable}`}
    >
      <body className="min-h-screen bg-[var(--ix-bg)] font-sans text-[var(--ix-text-body)] antialiased selection:bg-[#3558F7]/15 selection:text-[#192952]">
        <StructuredData />
        <AnalyticsScripts />
        <MotionProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-[#3558F7] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
          >
            Skip to main content
          </a>
          <Navbar />
          <main id="main-content" className="min-h-[70vh]">
            {children}
          </main>
          <Footer />
          <FloatingContact />
        </MotionProvider>
      </body>
    </html>
  );
}
