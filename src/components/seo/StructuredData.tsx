import { siteConfig } from "@/config/site";

export function StructuredData() {
  const baseUrl = siteConfig.domain.replace(/\/$/, "");
  const sameAs = [
    siteConfig.socials.linkedin,
    siteConfig.socials.instagram,
    siteConfig.socials.github,
    siteConfig.socials.youtube,
  ].filter(Boolean);

  const organizationJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: siteConfig.brandName,
    url: siteConfig.domain,
    logo: `${baseUrl}${siteConfig.logo.markPath}`,
    description:
      "Career education, practical skill development, internship pathways, mentorship, and employer connectivity ecosystem.",
    areaServed: ["Hosur", "Tamil Nadu", "Karnataka", "India"],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Hosur",
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
  };

  if (siteConfig.contact.email) {
    organizationJsonLd.email = siteConfig.contact.email;
  }
  if (sameAs.length > 0) {
    organizationJsonLd.sameAs = sameAs;
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
    />
  );
}
