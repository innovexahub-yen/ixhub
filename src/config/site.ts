export interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string; description?: string }[];
}

export const siteConfig = {
  brandName: "Innovexa Hub",
  shortName: "Innovexa Hub",
  tagline: "Bridging the gap between education and employment.",
  heroHeadline: "Education That Takes You Beyond the Classroom.",
  heroDescription:
    "Build industry-relevant skills, gain practical experience, receive personalised career guidance and connect with opportunities that move your career forward.",
  domain: process.env.NEXT_PUBLIC_SITE_URL || "https://ixhub.in",
  legalEntity: {
    name:
      process.env.NEXT_PUBLIC_LEGAL_ENTITY_NAME ||
      "IXHUB Career Education Private Limited",
    registrationStatus:
      process.env.NEXT_PUBLIC_LEGAL_REGISTRATION_STATUS ||
      "Incorporation in progress",
    isIncorporated: process.env.NEXT_PUBLIC_LEGAL_IS_INCORPORATED === "true",
    headquarters: "Hosur, Tamil Nadu, India",
    focusRegions: ["Tamil Nadu", "Karnataka", "Pan-India"],
  },
  logo: {
    assetPath:
      process.env.NEXT_PUBLIC_BRAND_LOGO_PATH || "/brand/ixhub-logo.png",
    markPath:
      process.env.NEXT_PUBLIC_BRAND_MARK_PATH || "/brand/ixhub-mark.png",
    darkAssetPath:
      process.env.NEXT_PUBLIC_BRAND_LOGO_DARK_PATH ||
      "/brand/ixhub-logo-dark.png",
    isAssetPending: false,
    alt: "IXHUB — Innovexa Hub",
  },
  contact: {
    // Only rendered when explicitly configured via environment variables (no invented placeholders)
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "",
    whatsappNumber:
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/[^\d]/g, "") || "",
    whatsappDisplay: process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY?.trim() || "",
    locationLabel: "Hosur, Tamil Nadu, India",
  },
  analytics: {
    ga4MeasurementId: process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID?.trim() || "",
    googleSiteVerification:
      process.env.NEXT_PUBLIC_GSC_VERIFICATION?.trim() || "",
  },
  socials: {
    linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL?.trim() || "",
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() || "",
    github: process.env.NEXT_PUBLIC_GITHUB_URL?.trim() || "",
    youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL?.trim() || "",
  },
  navItems: [
    { label: "Home", href: "/" },
    {
      label: "About",
      href: "/about",
      children: [
        {
          label: "About Innovexa Hub",
          href: "/about",
          description: "Our story, leadership, and ecosystem model",
        },
        {
          label: "Vision & Mission",
          href: "/vision-mission",
          description: "Building India's career and talent infrastructure",
        },
      ],
    },
    {
      label: "Programs",
      href: "/programs",
      children: [
        {
          label: "All Career Programs",
          href: "/programs",
          description: "7 practical technical capability tracks",
        },
        {
          label: "Student Pathway Program (SSP)",
          href: "/ssp",
          description: "Guided Learn → Build → Intern → Place track",
        },
      ],
    },
    { label: "For Students", href: "/for-students" },
    { label: "For Colleges", href: "/for-colleges" },
    { label: "For Employers", href: "/for-employers" },
    { label: "Contact", href: "/contact" },
  ] satisfies NavItem[],
} as const;

export function buildWhatsAppUrl(customMessage?: string): string | null {
  if (!siteConfig.contact.whatsappNumber) return null;
  const text = encodeURIComponent(
    customMessage ||
      "Hello Innovexa Hub team, I would like to learn more about your career programs and ecosystem."
  );
  return `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${text}`;
}

export function buildMailtoUrl(subject?: string, body?: string): string | null {
  if (!siteConfig.contact.email) return null;
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  const query = params.toString();
  return `mailto:${siteConfig.contact.email}${query ? `?${query}` : ""}`;
}
