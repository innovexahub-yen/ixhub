import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy, data safeguarding, minor consent, retention, and deletion request practices for Innovexa Hub.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 sm:text-sm">
          <strong>Legal Review Notice:</strong> This Privacy Policy text is a
          structured draft prepared for the initial release of{" "}
          {siteConfig.brandName} ({siteConfig.legalEntity.name},{" "}
          {siteConfig.legalEntity.registrationStatus}) and must undergo formal
          legal review before live commercial publication. Do not treat this
          draft as certified legal compliance.
        </div>

        <h1 className="font-display mt-8 text-3xl font-bold tracking-tight text-[#192952] sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          Applies to {siteConfig.brandName} ({siteConfig.domain}) ·{" "}
          {siteConfig.legalEntity.headquarters}
        </p>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-[#475569] sm:text-base">
          <section>
            <h2 className="font-display text-xl font-bold text-[#192952]">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              When you voluntarily submit an enquiry or application form on{" "}
              {siteConfig.brandName}, we collect only the information you
              provide, such as your name, email address, phone/WhatsApp number,
              educational or organisational affiliation, qualification, area of
              interest, optional portfolio links, and optional resume documents
              (when private file storage is enabled).
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-[#192952]">
              2. Explicit Consent &amp; Purpose Limitation
            </h2>
            <p className="mt-2">
              Personal information is collected strictly with your explicit,
              un-preselected consent for responding to programme enquiries,
              evaluating internship applications, coordinating institutional
              collaborations, or discussing employer hiring requirements.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-[#192952]">
              3. Safeguarding Applicants Under 18
            </h2>
            <p className="mt-2">
              School students (such as Class 11–12 learners) or applicants under
              18 years of age must confirm their age bracket before submitting
              personal information. Verifiable parent or legal guardian details
              and explicit guardian consent are required prior to collecting or
              reviewing under-18 enquiry submissions, aligned with applicable
              Indian data-protection principles (subject to legal review).
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-[#192952]">
              4. Resume Storage &amp; Access Controls
            </h2>
            <p className="mt-2">
              Uploaded resumes are validated by file type and size and stored in
              access-controlled private storage rather than public directories
              or spreadsheets. Only an internal storage identifier is logged
              with enquiry records for authorised team review.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-[#192952]">
              5. Data Retention &amp; Deletion Requests
            </h2>
            <p className="mt-2">
              Enquiry records and resumes are retained only for the duration
              needed to process your request and maintain reasonable
              administrative records, after which they are scheduled for
              periodic review and deletion. You may request access, correction,
              or deletion of your personal data at any time through our{" "}
              <Link
                href="/contact"
                className="font-semibold text-[#3558F7] underline"
              >
                Contact page
              </Link>{" "}
              {siteConfig.contact.email
                ? `or by writing to ${siteConfig.contact.email}`
                : ""}
              .
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-[#192952]">
              6. Analytics &amp; Cookies
            </h2>
            <p className="mt-2">
              When configured, Google Analytics 4 measures aggregate traffic and
              high-level conversion actions (such as form submission events)
              without transmitting personally identifiable information in event
              parameters.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
