"use client";

import Link from "next/link";
import { Mail, MessageCircle, MapPin, ArrowUpRight } from "lucide-react";
import {
  siteConfig,
  buildMailtoUrl,
  buildWhatsAppUrl,
} from "@/config/site";
import { programsData } from "@/data/programs";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { trackEvent } from "@/components/analytics/AnalyticsTracker";

export function Footer() {
  const emailHref = buildMailtoUrl("Enquiry — Innovexa Hub");
  const whatsappHref = buildWhatsAppUrl(
    "Hello Innovexa Hub team, I would like to connect regarding your ecosystem."
  );

  return (
    <footer className="border-t border-[#E2E8F0] bg-[#F2F5FA] text-[#475569]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Summary */}
          <div className="lg:col-span-4">
            <BrandLogo variant="dark" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#475569]">
              {siteConfig.tagline} An integrated career education and talent
              development ecosystem connecting students, educational
              institutions, and hiring employers.
            </p>

            <div className="mt-6 space-y-2.5 text-sm text-[#192952]">
              <div className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#3558F7]"
                  aria-hidden="true"
                />
                <span>
                  {siteConfig.legalEntity.headquarters} · Serving Tamil Nadu,
                  Karnataka &amp; Pan-India
                </span>
              </div>

              {emailHref && (
                <a
                  href={emailHref}
                  onClick={() =>
                    trackEvent("email_click", { location: "footer" })
                  }
                  className="flex items-center gap-2.5 text-[#192952] transition-colors hover:text-[#3558F7]"
                >
                  <Mail
                    className="h-4 w-4 shrink-0 text-[#3558F7]"
                    aria-hidden="true"
                  />
                  <span>{siteConfig.contact.email}</span>
                </a>
              )}

              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("whatsapp_click", { location: "footer" })
                  }
                  className="inline-flex items-center gap-2.5 font-semibold text-[#3558F7] transition-colors hover:text-[#2445DF]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    WhatsApp{" "}
                    {siteConfig.contact.whatsappDisplay
                      ? `(${siteConfig.contact.whatsappDisplay})`
                      : "Connect"}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}

              {!emailHref && !whatsappHref && (
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 font-semibold text-[#3558F7] hover:underline"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Connect via online enquiry form</span>
                </Link>
              )}

              {[
                { label: "LinkedIn", href: siteConfig.socials.linkedin },
                { label: "Instagram", href: siteConfig.socials.instagram },
                { label: "GitHub", href: siteConfig.socials.github },
                { label: "YouTube", href: siteConfig.socials.youtube },
              ].some((s) => Boolean(s.href)) && (
                <div className="flex flex-wrap gap-3 pt-2">
                  {[
                    { label: "LinkedIn", href: siteConfig.socials.linkedin },
                    { label: "Instagram", href: siteConfig.socials.instagram },
                    { label: "GitHub", href: siteConfig.socials.github },
                    { label: "YouTube", href: siteConfig.socials.youtube },
                  ]
                    .filter((s) => Boolean(s.href))
                    .map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-semibold text-[#192952] hover:border-[#3558F7] hover:text-[#3558F7]"
                      >
                        <span>{s.label}</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            <div>
              <h3 className="text-xs font-bold tracking-wider uppercase text-[#192952]">
                Company
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/" className="hover:text-[#3558F7]">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#3558F7]">
                    About Innovexa Hub
                  </Link>
                </li>
                <li>
                  <Link href="/vision-mission" className="hover:text-[#3558F7]">
                    Vision &amp; Mission
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#3558F7]">
                    Contact &amp; Enquiries
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-wider uppercase text-[#192952]">
                Programs
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/programs" className="hover:text-[#3558F7]">
                    All Career Programs
                  </Link>
                </li>
                {programsData.slice(0, 5).map((program) => (
                  <li key={program.id}>
                    <Link
                      href={`/programs#${program.slug}`}
                      className="hover:text-[#3558F7]"
                    >
                      {program.shortTitle}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-wider uppercase text-[#192952]">
                Pathways
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/ssp" className="hover:text-[#3558F7]">
                    Student Pathway Program (SSP)
                  </Link>
                </li>
                <li>
                  <Link href="/for-students" className="hover:text-[#3558F7]">
                    For Students
                  </Link>
                </li>
                <li>
                  <Link
                    href="/for-students#internship-application"
                    className="hover:text-[#3558F7]"
                  >
                    Internship Applications
                  </Link>
                </li>
                <li>
                  <Link href="/for-colleges" className="hover:text-[#3558F7]">
                    For Colleges
                  </Link>
                </li>
                <li>
                  <Link href="/for-employers" className="hover:text-[#3558F7]">
                    For Employers
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-wider uppercase text-[#192952]">
                Legal &amp; Governance
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/privacy-policy" className="hover:text-[#3558F7]">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-[#3558F7]">
                    Terms &amp; Conditions
                  </Link>
                </li>
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-[#475569]">
                Placement assistance supports career readiness and employer
                connections and does not guarantee employment.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-12 flex flex-col gap-3 border-t border-[#E2E8F0] pt-8 pb-10 text-xs text-[#475569] sm:flex-row sm:items-center sm:justify-between sm:pb-4 lg:pr-44">
          <p>
            © {new Date().getFullYear()} {siteConfig.brandName}. Public-facing
            brand associated with {siteConfig.legalEntity.name} (
            {siteConfig.legalEntity.registrationStatus}).
          </p>
          <p className="font-semibold text-[#192952]">
            Hosur, Tamil Nadu, India · Learn → Intern → Get Placed
          </p>
        </div>
      </div>
    </footer>
  );
}
