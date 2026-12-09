import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  FolderGit2,
  UserCheck,
} from "lucide-react";
import { programsData } from "@/data/programs";
import { placementEcosystemValue } from "@/data/ecosystem";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  HeroEntrance,
  HoverLift,
  Reveal,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "Student Pathway Program (SSP)",
  description:
    "Explore the Innovexa Hub Student Pathway Program (SSP) — structured skill tracks, guided builds, supervised/partner internships, mentorship, and career readiness.",
  alternates: { canonical: "/ssp" },
};

const sspPhases = [
  {
    step: "01",
    title: "Skill Foundation & Domain Track",
    description:
      "Select a core technical track (AI/ML, Full Stack, Data Science, Cloud, Cybersecurity, Python, or Data Analytics) with live mentor-led assignments.",
    icon: BookOpen,
  },
  {
    step: "02",
    title: "Guided Builds & GitHub Proof-of-Work",
    description:
      "Build modular assignments and a capstone solution with code reviews, clean README documentation, and verifiable deliverables.",
    icon: FolderGit2,
  },
  {
    step: "03",
    title: "Supervised & Partner Internship Experience",
    description:
      "Apply your skills in structured simulated sprint environments or coordinated external partner internships as eligible openings arise.",
    icon: Briefcase,
  },
  {
    step: "04",
    title: "Career Readiness & Employer Connect",
    description:
      "Complete 1-to-1 mentorship, ATS resume review, LinkedIn positioning, technical mock interviews, and curated employer connections.",
    icon: Compass,
  },
] as const;

export default function SspPage() {
  return (
    <div>
      <section className="bg-[#192952] py-16 text-white sm:py-24">
        <div className="ix-container">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <HeroEntrance className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.16em] uppercase text-[#93C5FD]">
                <span className="h-[2px] w-5 bg-[#93C5FD]" aria-hidden="true" />
                <span>Student Pathway Program · SSP</span>
              </div>
              <h1 className="font-display text-hero-display mt-5 font-bold">
                One Guided Pathway From Classroom Theory to Career Readiness.
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-200">
                The Student Pathway Program (SSP) integrates practical technical
                training, verifiable GitHub projects, real or supervised
                internship sprints, and 1-to-1 placement readiness into a single
                cohort-guided journey.
              </p>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  href="/for-students#student-enquiry"
                  className="inline-flex items-center gap-2 rounded-md bg-[#3558F7] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#2445DF]"
                >
                  <span>Enquire for Next SSP Cohort</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/programs"
                  className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
                >
                  <span>Compare All 7 Tracks</span>
                </Link>
              </div>
            </HeroEntrance>

            <HeroEntrance delay={0.1} className="lg:col-span-5">
              <div className="rounded-xl border border-white/15 bg-[#111D3B] p-6 sm:p-7">
                <div className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#93C5FD]">
                  4-Phase Cohort Architecture
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {sspPhases.map((phase) => (
                    <div
                      key={phase.step}
                      className="rounded-lg border border-white/10 bg-white/5 p-3.5"
                    >
                      <div className="text-[11px] font-bold tracking-wider text-[#93C5FD]">
                        PHASE {phase.step}
                      </div>
                      <div className="font-display mt-1 text-sm font-bold text-white">
                        {phase.title}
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
            eyebrow="Program Structure"
            title="Four Structured SSP Milestones"
            description="Every SSP learner progresses through measurable practical checkpoints rather than passive lecture hours."
          />

          <StaggerGrid className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {sspPhases.map((phase) => {
              const Icon = phase.icon;
              return (
                <StaggerItem key={phase.step}>
                  <HoverLift className="h-full">
                    <div className="h-full rounded-lg border border-[#E2E8F0] bg-white p-6 transition-colors hover:border-[#3558F7]/40">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold tracking-wider text-[#3558F7]">
                          PHASE {phase.step}
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#EEF3FF] text-[#3558F7]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                      </div>
                      <h2 className="font-display mt-4 text-lg font-bold text-[#192952]">
                        {phase.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                        {phase.description}
                      </p>
                    </div>
                  </HoverLift>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="ix-container">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <SectionHeading
                eyebrow="Who SSP Is For"
                title="Built for Students & Early-Career Builders"
                description="Offered online across India and in hybrid cohorts connected to our Hosur hub."
              />
              <ul className="mt-6 space-y-3 text-sm text-[#1E293B]">
                {[
                  "College students building practical skills alongside degree coursework",
                  "Final-year engineering, science, and graduate job seekers",
                  "Learners looking for guided GitHub portfolios and mock interviews",
                  "Career switchers needing structured mentor feedback",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3558F7]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-4 text-xs leading-relaxed text-[#475569]">
                <div className="flex items-start gap-2">
                  <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3558F7]" />
                  <span>{placementEcosystemValue.disclaimer}</span>
                </div>
              </div>
            </div>

            <Reveal className="lg:col-span-7">
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-[#192952]">
                  Available SSP Specialization Tracks
                </h2>
                <p className="mt-1.5 text-sm text-[#475569]">
                  Select any track below to enquire directly with your preferred
                  focus area:
                </p>

                <StaggerGrid className="mt-5 grid gap-3 sm:grid-cols-2">
                  {programsData.map((program) => (
                    <StaggerItem key={program.id}>
                      <Link
                        href={`/for-students?program=${encodeURIComponent(
                          program.title
                        )}#student-enquiry`}
                        className="group flex items-center justify-between rounded-md border border-[#E2E8F0] bg-white px-4 py-3.5 transition-all hover:-translate-y-0.5 hover:border-[#3558F7]"
                      >
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[#3558F7]">
                            {program.category}
                          </div>
                          <div className="font-display mt-0.5 text-sm font-bold text-[#192952] group-hover:text-[#3558F7]">
                            {program.shortTitle}
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#3558F7]" />
                      </Link>
                    </StaggerItem>
                  ))}
                </StaggerGrid>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
