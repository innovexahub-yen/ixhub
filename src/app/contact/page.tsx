import type { Metadata } from "next";
import Link from "next/link";
import {
  Mail,
  MessageCircle,
  MapPin,
  ArrowRight,
  Users,
  GraduationCap,
  Building2,
} from "lucide-react";
import {
  siteConfig,
  buildMailtoUrl,
  buildWhatsAppUrl,
} from "@/config/site";
import { GeneralContactForm } from "@/components/forms/GeneralContactForm";
import { HeroEntrance } from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "Contact & Enquiries",
  description:
    "Reach Innovexa Hub in Hosur, Tamil Nadu for career programmes, internship applications, college partnerships, and corporate hiring enquiries.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const mailtoUrl = buildMailtoUrl("General Enquiry — Innovexa Hub");
  const whatsappUrl = buildWhatsAppUrl(
    "Hello Innovexa Hub team, I would like to connect regarding your career ecosystem."
  );

  return (
    <div>
      <section className="border-b border-[#E2E8F0] bg-[#F7F9FC] py-14 sm:py-20">
        <div className="ix-container">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <HeroEntrance className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.16em] uppercase text-[#3558F7]">
                <span className="h-[2px] w-5 bg-[#3558F7]" aria-hidden="true" />
                <span>Contact Innovexa Hub</span>
              </div>
              <h1 className="font-display text-hero-display mt-4 font-bold text-[#192952]">
                Connect With Our Team.
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#475569]">
                Whether you are a student exploring career programmes, a college
                building campus employability, or an employer looking for
                job-ready talent — we are ready to collaborate.
              </p>
            </HeroEntrance>

            <HeroEntrance delay={0.08} className="lg:col-span-5">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
                <div className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#3558F7]">
                  Headquarters &amp; Coverage
                </div>
                <div className="font-display mt-2 text-lg font-bold text-[#192952]">
                  {siteConfig.legalEntity.headquarters}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                  Serving Tamil Nadu, Karnataka &amp; Pan-India online and hybrid
                  cohorts.
                </p>
              </div>
            </HeroEntrance>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="ix-container">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-7">
                <h2 className="font-display text-lg font-bold text-[#192952]">
                  Direct Channels
                </h2>
                <div className="mt-5 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#3558F7]" />
                    <div>
                      <div className="font-bold text-[#192952]">
                        Headquarters
                      </div>
                      <div className="text-[#475569]">
                        {siteConfig.legalEntity.headquarters}
                      </div>
                      <div className="mt-0.5 text-xs text-[#475569]">
                        Serving Tamil Nadu, Karnataka &amp; Pan-India
                      </div>
                    </div>
                  </div>

                  {mailtoUrl ? (
                    <div className="flex items-start gap-3">
                      <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#3558F7]" />
                      <div>
                        <div className="font-bold text-[#192952]">
                          Business Email
                        </div>
                        <a
                          href={mailtoUrl}
                          className="font-semibold text-[#3558F7] hover:underline"
                        >
                          {siteConfig.contact.email}
                        </a>
                      </div>
                    </div>
                  ) : null}

                  {whatsappUrl ? (
                    <div className="flex items-start gap-3">
                      <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#3558F7]" />
                      <div>
                        <div className="font-bold text-[#192952]">
                          WhatsApp
                        </div>
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-semibold text-[#3558F7] hover:underline"
                        >
                          <span>
                            Message on WhatsApp
                            {siteConfig.contact.whatsappDisplay
                              ? ` (${siteConfig.contact.whatsappDisplay})`
                              : ""}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  ) : null}

                  {!mailtoUrl && !whatsappUrl && (
                    <div className="rounded-md border border-[#E2E8F0] bg-white p-4 text-xs leading-relaxed text-[#475569]">
                      Submit your details via the enquiry form on this page or
                      any pathway-specific form below — our admissions and
                      partnerships team reviews submissions daily and responds
                      within 1–2 business days.
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-lg border border-[#E2E8F0] bg-white p-7">
                <h2 className="font-display text-lg font-bold text-[#192952]">
                  Specialized Enquiry Forms
                </h2>
                <p className="mt-1.5 text-xs text-[#475569]">
                  For faster routing, use the form dedicated to your journey:
                </p>
                <div className="mt-4 space-y-2.5">
                  <Link
                    href="/for-students#student-enquiry"
                    className="flex items-center justify-between rounded-md border border-[#E2E8F0] px-4 py-3 text-sm font-semibold text-[#192952] transition-colors hover:border-[#3558F7] hover:bg-[#F7F9FC]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Users className="h-4 w-4 text-[#3558F7]" />
                      <span>Student &amp; Course Enquiry</span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#3558F7]" />
                  </Link>
                  <Link
                    href="/for-students#internship-application"
                    className="flex items-center justify-between rounded-md border border-[#E2E8F0] px-4 py-3 text-sm font-semibold text-[#192952] transition-colors hover:border-[#3558F7] hover:bg-[#F7F9FC]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Users className="h-4 w-4 text-[#3558F7]" />
                      <span>Internship Application</span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#3558F7]" />
                  </Link>
                  <Link
                    href="/for-colleges#college-enquiry"
                    className="flex items-center justify-between rounded-md border border-[#E2E8F0] px-4 py-3 text-sm font-semibold text-[#192952] transition-colors hover:border-[#3558F7] hover:bg-[#F7F9FC]"
                  >
                    <span className="flex items-center gap-2.5">
                      <GraduationCap className="h-4 w-4 text-[#3558F7]" />
                      <span>College Partnership Enquiry</span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#3558F7]" />
                  </Link>
                  <Link
                    href="/for-employers#employer-enquiry"
                    className="flex items-center justify-between rounded-md border border-[#E2E8F0] px-4 py-3 text-sm font-semibold text-[#192952] transition-colors hover:border-[#3558F7] hover:bg-[#F7F9FC]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Building2 className="h-4 w-4 text-[#3558F7]" />
                      <span>Employer Hiring Enquiry</span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#3558F7]" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
                <h2 className="font-display text-2xl font-bold text-[#192952]">
                  Send Us a Message
                </h2>
                <p className="mt-2 text-sm text-[#475569]">
                  Fill in the details below and our team will respond with
                  relevant information.
                </p>
                <div className="mt-6">
                  <GeneralContactForm sourcePage="/contact" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
