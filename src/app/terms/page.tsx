import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms and conditions, programme disclosures, internship classifications, and non-guarantee of employment policy for Innovexa Hub.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 sm:text-sm">
          <strong>Legal Review Notice:</strong> These Terms &amp; Conditions are
          a preliminary draft prepared for {siteConfig.brandName} (
          {siteConfig.legalEntity.name} —{" "}
          {siteConfig.legalEntity.registrationStatus}) and require formal review
          by qualified legal counsel before public commercial operations.
        </div>

        <h1 className="font-display mt-8 text-3xl font-bold tracking-tight text-[#192952] sm:text-4xl">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          {siteConfig.brandName} · {siteConfig.legalEntity.headquarters}
        </p>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-[#475569] sm:text-base">
          <section>
            <h2 className="font-display text-xl font-bold text-[#192952]">
              1. Brand &amp; Legal Entity Disclosure
            </h2>
            <p className="mt-2">
              {siteConfig.brandName} is the public-facing brand associated with{" "}
              {siteConfig.legalEntity.name} (registration status:{" "}
              {siteConfig.legalEntity.registrationStatus}). References to{" "}
              {siteConfig.brandName} do not imply finalised corporate
              incorporation until official registration is verified and updated.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-[#192952]">
              2. No Guaranteed Employment
            </h2>
            <p className="mt-2">
              {siteConfig.brandName} provides practical skill education,
              mentorship, interview preparation, and placement assistance.
              Placement assistance does not constitute a guarantee, promise, or
              warranty of employment or specific compensation. Hiring outcomes
              depend on employer selection criteria, candidate performance, and
              market availability.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-[#192952]">
              3. Distinction Between Real &amp; Simulated Internships
            </h2>
            <p className="mt-2">
              Where internship pathways are offered, external partner-company
              internships are clearly distinguished from structured, internally
              supervised project-based simulated internships. Simulated
              internships are guided educational experiences and do not
              represent employment with an external company.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-[#192952]">
              4. Future &amp; Planned Initiatives
            </h2>
            <p className="mt-2">
              Initiatives listed under &ldquo;Building the Future of Career
              Infrastructure&rdquo; (including proctored skill examinations,
              AI-assisted campus recruitment, Hiring-as-a-Service, national
              hackathons, school career pathways, and the student venture
              studio) represent planned or evolving verticals and are not
              offered as immediately operational self-serve services unless
              expressly confirmed.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-[#192952]">
              5. Enquiries &amp; Institutional Affiliations
            </h2>
            <p className="mt-2">
              Submitting an enquiry does not create an enrolment contract or
              institutional partnership until mutually confirmed in writing.
              Mentions of target geographies or institutional categories do not
              imply endorsement or affiliation with any specific school,
              college, university, or employer. For questions, visit our{" "}
              <Link
                href="/contact"
                className="font-semibold text-[#3558F7] underline"
              >
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
