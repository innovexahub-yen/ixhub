import { siteConfig } from "@/config/site";

export function StructuredData() {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: siteConfig.brandName,
    url: siteConfig.domain,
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

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
    />
  );
}
