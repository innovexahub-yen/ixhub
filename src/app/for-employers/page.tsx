import type { Metadata } from "next";
import { ArrowRight, Building2, CheckCircle2, Info } from "lucide-react";
import { employerAudienceData } from "@/data/audiences";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { EmployerHiringForm } from "@/components/forms/EmployerHiringForm";
import {
  HeroEntrance,
  Reveal,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "For Employers",
  description:
    "Partner with Innovexa Hub to access job-ready entry-level talent, internship-to-hire candidates, skill assessments, and hackathon-based talent discovery.",
  alternates: { canonical: "/for-employers" },
};

export default function ForEmployersPage() {
  return (
    <div>
      <section className="bg-[#111D3B] py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <HeroEntrance className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] uppercase text-[#93C5FD]">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{employerAudienceData.badge}</span>
            </div>
            <h1 className="font-display text-hero-display mt-5 font-bold">
              {employerAudienceData.headline}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-200">
              {employerAudienceData.subheadline}
            </p>
            <div className="mt-8">
              <a
                href="#employer-enquiry"
                className="inline-flex items-center gap-2 rounded-md bg-[#3558F7] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#2445DF]"
              >
                <span>Build Your Talent Pipeline</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </HeroEntrance>
        </div>
      </section>

      <section className="bg-[#F7F9FC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Hiring Friction"
            title="Why Early-Career Hiring Needs Better Skill Signals"
          />
          <StaggerGrid className="mt-10 grid gap-5 sm:grid-cols-2">
            {employerAudienceData.challenges.map((challenge) => (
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
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Employer Solutions"
            title="Talent Development & Recruitment Partnerships"
          />

          <StaggerGrid className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {employerAudienceData.solutions.map((solution, idx) => (
              <StaggerItem key={solution.title}>
                <div className="border-t border-[#E2E8F0] pt-5 transition-colors hover:border-[#3558F7]">
                  <span className="text-xs font-bold text-[#3558F7]">
                    0{idx + 1}
                  </span>
                  <h3 className="font-display mt-1.5 text-lg font-bold text-[#192952]">
                    {solution.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {solution.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <Reveal className="mt-10 flex items-start gap-3 rounded-lg border border-[#E2E8F0] bg-[#EEF3FF] p-5 text-xs leading-relaxed text-[#192952] sm:text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3558F7]" />
            <span>{employerAudienceData.transparencyNote}</span>
          </Reveal>
        </div>
      </section>

      <section id="employer-enquiry" className="bg-[#F7F9FC] py-16 sm:py-20">
        <Reveal className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Hiring & Workforce Enquiry"
            title="Find Your Next Talent"
            description="Tell us about your team's skill requirements, roles, or corporate training goals."
          />

          <div className="mt-8 rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
            <EmployerHiringForm sourcePage="/for-employers" />
          </div>
        </Reveal>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            eyebrow="Employer FAQ"
            title="Questions From Hiring Teams"
          />
          <div className="mt-10">
            <FaqAccordion items={employerAudienceData.faqs} />
          </div>
        </div>
      </section>
    </div>
  );
}
