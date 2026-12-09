import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, GraduationCap } from "lucide-react";
import { collegeAudienceData } from "@/data/audiences";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { CollegePartnershipForm } from "@/components/forms/CollegePartnershipForm";
import {
  HeroEntrance,
  HoverLift,
  Reveal,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "For Colleges & Institutions",
  description:
    "Partner with Innovexa Hub for industry-aligned training, campus skill assessments, internship programmes, hackathons, and student employability support.",
  alternates: { canonical: "/for-colleges" },
};

export default function ForCollegesPage() {
  return (
    <div>
      <section className="bg-[#192952] py-16 text-white sm:py-24">
        <div className="ix-container">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <HeroEntrance className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] uppercase text-[#93C5FD]">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{collegeAudienceData.badge}</span>
              </div>
              <h1 className="font-display text-hero-display mt-5 font-bold">
                {collegeAudienceData.headline}
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-200">
                {collegeAudienceData.subheadline}
              </p>
              <div className="mt-8">
                <a
                  href="#college-enquiry"
                  className="inline-flex items-center gap-2 rounded-md bg-[#3558F7] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#2445DF]"
                >
                  <span>Partner With Innovexa Hub</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </HeroEntrance>

            <HeroEntrance delay={0.1} className="lg:col-span-5">
              <div className="rounded-xl border border-white/15 bg-[#111D3B] p-6 sm:p-7">
                <div className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#93C5FD]">
                  Partnership Framework
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {collegeAudienceData.partnershipSteps.map((item) => (
                    <div
                      key={item.step}
                      className="rounded-lg border border-white/10 bg-white/5 p-3.5"
                    >
                      <div className="text-[11px] font-bold tracking-wider text-[#93C5FD]">
                        STEP {item.step}
                      </div>
                      <div className="font-display mt-1 text-sm font-bold text-white">
                        {item.title}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </HeroEntrance>
          </div>
        </div>
      </section>

      <section className="bg-[#F7F9FC] py-16 sm:py-20">
        <div className="ix-container">
          <SectionHeading
            eyebrow="Institutional Context"
            title="Bridging Campus Curricula and Real Hiring Signals"
          />
          <StaggerGrid className="mt-10 grid gap-5 sm:grid-cols-2">
            {collegeAudienceData.challenges.map((challenge) => (
              <StaggerItem key={challenge}>
                <div className="flex h-full items-start gap-3.5 rounded-lg border border-[#E2E8F0] bg-white p-6">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#3558F7]" />
                  <p className="text-sm leading-relaxed text-[#475569] sm:text-base">
                    {challenge}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="ix-container">
          <SectionHeading
            eyebrow="Institutional Solutions"
            title="Modular Collaboration Built Around Your Academic Calendar"
          />

          <StaggerGrid className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {collegeAudienceData.services.map((service, idx) => (
              <StaggerItem key={service.title}>
                <div className="border-t border-[#E2E8F0] pt-5 transition-colors hover:border-[#3558F7]">
                  <span className="text-xs font-bold text-[#3558F7]">
                    0{idx + 1}
                  </span>
                  <h3 className="font-display mt-1.5 text-lg font-bold text-[#192952]">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {service.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      <section className="bg-[#F7F9FC] py-16 sm:py-20">
        <div className="ix-container">
          <SectionHeading
            eyebrow="How We Collaborate"
            title="Our Four-Step Partnership Process"
          />

          <StaggerGrid className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {collegeAudienceData.partnershipSteps.map((item) => (
              <StaggerItem key={item.step}>
                <HoverLift className="h-full">
                  <div className="h-full rounded-lg border border-[#E2E8F0] bg-white p-6 transition-colors hover:border-[#3558F7]/40">
                    <span className="text-xs font-bold tracking-wider text-[#3558F7]">
                      STEP {item.step}
                    </span>
                    <h3 className="font-display mt-2 text-lg font-bold text-[#192952]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      {item.description}
                    </p>
                  </div>
                </HoverLift>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      <section id="college-enquiry" className="bg-white py-16 sm:py-20">
        <div className="ix-container">
          <Reveal className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:sticky lg:top-28 lg:col-span-5">
              <SectionHeading
                eyebrow="Institutional Enquiry"
                title="Partner With Innovexa Hub"
                description="Share your institution's requirements and our academic partnerships team will coordinate an exploratory call."
              />
              <div className="mt-6 space-y-2.5 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-5 text-xs leading-relaxed text-[#475569]">
                <div className="font-bold uppercase tracking-wider text-[#192952]">
                  Collaboration Formats
                </div>
                <p>Semester-aligned technical bootcamps, hackathons, SSP cohorts, and campus skill audits tailored for your academic calendar.</p>
              </div>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
              <CollegePartnershipForm sourcePage="/for-colleges" />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#F7F9FC] py-16 sm:py-20">
        <div className="ix-container">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:sticky lg:top-28 lg:col-span-4">
              <SectionHeading
                eyebrow="Institutional FAQ"
                title="Questions From Placement & Academic Teams"
              />
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={collegeAudienceData.faqs} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
