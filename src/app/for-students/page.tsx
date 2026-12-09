import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Briefcase } from "lucide-react";
import { studentAudienceData } from "@/data/audiences";
import { programsData } from "@/data/programs";
import {
  ecosystemStages,
  internshipModels,
  placementEcosystemValue,
} from "@/data/ecosystem";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { StudentEnquiriesTabs } from "@/components/forms/StudentEnquiriesTabs";
import {
  HeroEntrance,
  HoverLift,
  Reveal,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "For Students",
  description:
    "Start your career journey with Innovexa Hub. Practical tech courses, real & simulated internships, 1-to-1 career guidance, portfolio building, and placement assistance.",
  alternates: { canonical: "/for-students" },
};

export default async function ForStudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ program?: string }>;
}) {
  const params = await searchParams;
  const initialProgram = params.program || "";

  return (
    <div>
      <section className="bg-[#192952] py-16 text-white sm:py-24">
        <div className="ix-container">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <HeroEntrance className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.16em] uppercase text-[#93C5FD]">
                <span className="h-[2px] w-5 bg-[#93C5FD]" aria-hidden="true" />
                <span>{studentAudienceData.badge}</span>
              </div>
              <h1 className="font-display text-hero-display mt-5 font-bold">
                {studentAudienceData.headline}
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-200">
                {studentAudienceData.subheadline}
              </p>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <a
                  href="#student-enquiry"
                  className="inline-flex items-center gap-2 rounded-md bg-[#3558F7] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#2445DF]"
                >
                  <span>Start Your Career Journey</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#internship-application"
                  className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/15"
                >
                  <span>Apply for Internships</span>
                </a>
              </div>
            </HeroEntrance>

            <HeroEntrance delay={0.1} className="lg:col-span-5">
              <div className="rounded-xl border border-white/15 bg-[#111D3B] p-6 sm:p-7">
                <div className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#93C5FD]">
                  Student Pathway Highlights
                </div>
                <div className="mt-4 divide-y divide-white/10">
                  {ecosystemStages.map((stage) => (
                    <div key={stage.key} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="text-xs font-bold tracking-wider uppercase text-[#93C5FD]">
                        Stage {stage.step} · {stage.label}
                      </div>
                      <div className="font-display mt-1 text-base font-bold text-white">
                        {stage.headline}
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
          <div className="grid gap-8 lg:grid-cols-2">
            <Reveal className="rounded-lg border border-[#E2E8F0] bg-white p-8">
              <h2 className="font-display text-2xl font-bold text-[#192952]">
                Common Career Challenges Students Face
              </h2>
              <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-[#475569]">
                {studentAudienceData.challenges.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#3558F7]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal
              delay={0.08}
              className="rounded-lg border border-[#E2E8F0] bg-white p-8"
            >
              <h2 className="font-display text-2xl font-bold text-[#192952]">
                Who Innovexa Hub Supports
              </h2>
              <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-[#475569]">
                {studentAudienceData.whoItIsFor.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3558F7]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="ix-container">
          <SectionHeading
            eyebrow="Your Journey"
            title="LEARN → INTERN → GET PLACED"
            description="Every stage prepares you for the next — combining technical mastery, practical proof-of-work, mentorship, and employer access."
          />

          <StaggerGrid className="mt-10 grid gap-6 md:grid-cols-3">
            {ecosystemStages.map((stage) => (
              <StaggerItem key={stage.key}>
                <HoverLift className="h-full">
                  <div className="h-full rounded-lg border border-[#E2E8F0] bg-[#EEF3FF]/60 p-6">
                    <div className="text-xs font-bold tracking-wider uppercase text-[#3558F7]">
                      Stage {stage.step} · {stage.label}
                    </div>
                    <h3 className="font-display mt-2 text-lg font-bold text-[#192952]">
                      {stage.headline}
                    </h3>
                    <p className="mt-2 text-sm text-[#475569]">
                      {stage.description}
                    </p>
                  </div>
                </HoverLift>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <StaggerGrid className="mt-14 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {studentAudienceData.offerings.map((item, idx) => (
              <StaggerItem key={item.title}>
                <div className="border-t border-[#E2E8F0] pt-5 transition-colors hover:border-[#3558F7]">
                  <span className="text-xs font-bold text-[#3558F7]">
                    0{idx + 1}
                  </span>
                  <h3 className="font-display mt-1.5 text-base font-bold text-[#192952]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {item.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <div className="mt-12 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-6 sm:flex sm:items-center sm:justify-between">
            <div>
              <div className="text-sm font-bold text-[#192952]">
                7 Core Career Tracks Available for Enquiry
              </div>
              <p className="mt-1 text-xs text-[#475569]">
                {programsData.map((p) => p.shortTitle).join(" · ")}
              </p>
            </div>
            <Link
              href="/programs"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#3558F7] hover:underline sm:mt-0"
            >
              <span>Browse All Programmes</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[#F7F9FC] py-16 sm:py-20">
        <div className="ix-container">
          <SectionHeading
            eyebrow="Internships & Readiness"
            title="Clear Pathways Without Misleading Claims"
          />
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {internshipModels.map((model) => (
              <div
                key={model.title}
                className="rounded-lg border border-[#E2E8F0] bg-white p-6"
              >
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#3558F7]">
                  <Briefcase className="h-3.5 w-3.5" />
                  <span>{model.badge}</span>
                </div>
                <h3 className="font-display mt-2 text-xl font-bold text-[#192952]">
                  {model.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  {model.description}
                </p>
                <p className="mt-4 rounded-md border border-[#E2E8F0] bg-[#F7F9FC] p-3 text-xs text-[#475569]">
                  {model.clarification}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-lg border border-[#E2E8F0] bg-white p-5 text-xs leading-relaxed text-[#475569]">
            {placementEcosystemValue.disclaimer}
          </div>
        </div>
      </section>

      <section
        id="student-enquiry"
        className="scroll-mt-24 bg-white py-16 sm:py-20"
      >
        <div className="ix-container">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:sticky lg:top-28 lg:col-span-4">
              <SectionHeading
                eyebrow="Student Application & Enquiry"
                title="Start Your Career Journey"
                description="Choose between a Programme / SSP enquiry or an Internship pathway application."
              />
              <div className="mt-6 space-y-3 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-5 text-xs leading-relaxed text-[#475569]">
                <div className="font-bold uppercase tracking-wider text-[#192952]">
                  What Happens Next
                </div>
                <p>1. Submit your programme track or internship preference.</p>
                <p>2. Receive confirmed online or Hosur hybrid cohort options.</p>
                <p>3. Connect 1-to-1 with an IXHUB coordinator on readiness steps.</p>
              </div>
            </div>

            <div className="lg:col-span-8">
              <StudentEnquiriesTabs initialProgram={initialProgram} />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F7F9FC] py-16 sm:py-20">
        <div className="ix-container">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:sticky lg:top-28 lg:col-span-4">
              <SectionHeading
                eyebrow="Student FAQ"
                title="Questions From Learners"
                description="Everything students ask about projects, internships, delivery format, and career readiness."
              />
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={studentAudienceData.faqs} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
