import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Briefcase,
  Building2,
  GraduationCap,
  Users,
  CheckCircle2,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  problemPoints,
  internshipModels,
  mentorshipPillars,
  placementEcosystemValue,
  hackathonHighlights,
  homepageFaqs,
} from "@/data/ecosystem";
import { HeroEcosystem3D } from "@/components/hero/HeroEcosystem3D";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { HomepageCoursesGrid } from "@/components/programs/HomepageCoursesGrid";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import {
  Reveal,
  HeroEntrance,
  StaggerGrid,
  StaggerItem,
  HoverLift,
} from "@/components/motion/MotionPrimitives";
import {
  EcosystemInteractive,
  LearningProcessTimeline,
} from "@/components/sections/EcosystemInteractive";

export default function HomePage() {
  return (
    <>
      {/* SECTION 1: CORPORATE EDITORIAL HERO */}
      <section className="border-b border-[#E2E8F0] bg-white pt-12 pb-16 sm:pt-18 sm:pb-24">
        <div className="ix-container">
          <div className="grid items-center gap-12 lg:grid-cols-12 xl:gap-16">
            <div className="lg:col-span-6">
              <HeroEntrance delay={0}>
                <div className="inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.16em] uppercase text-[#3558F7]">
                  <span className="h-[2px] w-5 bg-[#3558F7]" aria-hidden="true" />
                  <span>{siteConfig.tagline}</span>
                </div>
              </HeroEntrance>

              <HeroEntrance delay={0.06}>
                <h1 className="font-display text-hero-display mt-5 font-bold text-[#192952]">
                  Education That Takes You{" "}
                  <span className="text-[#3558F7]">Beyond the Classroom.</span>
                </h1>
              </HeroEntrance>

              <HeroEntrance delay={0.12}>
                <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#475569] sm:text-lg">
                  {siteConfig.heroDescription}
                </p>
              </HeroEntrance>

              <HeroEntrance delay={0.18}>
                <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                  <Link
                    href="/for-students#student-enquiry"
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-[#3558F7] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#2445DF]"
                  >
                    <span>Start Your Career Journey</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <a
                    href="#our-ecosystem"
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-6 py-3.5 text-sm font-semibold text-[#192952] transition-colors hover:border-[#192952] hover:bg-[#F7F9FC]"
                  >
                    <span>Explore Our Ecosystem</span>
                  </a>
                </div>
              </HeroEntrance>

              <HeroEntrance delay={0.24}>
                <div className="mt-10 grid grid-cols-3 divide-x divide-[#E2E8F0] border-t border-[#E2E8F0] pt-6">
                  <Link
                    href="/for-students"
                    className="group pr-3 transition-colors"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#192952] group-hover:text-[#3558F7]">
                      <Users className="h-3.5 w-3.5 text-[#3558F7]" />
                      <span>For Students</span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#475569]">
                      Skills &amp; internships
                    </p>
                  </Link>
                  <Link
                    href="/for-colleges"
                    className="group px-3 transition-colors"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#192952] group-hover:text-[#3558F7]">
                      <GraduationCap className="h-3.5 w-3.5 text-[#3558F7]" />
                      <span>For Colleges</span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#475569]">
                      Campus readiness
                    </p>
                  </Link>
                  <Link
                    href="/for-employers"
                    className="group pl-3 transition-colors"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#192952] group-hover:text-[#3558F7]">
                      <Building2 className="h-3.5 w-3.5 text-[#3558F7]" />
                      <span>For Employers</span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#475569]">
                      Pre-vetted talent
                    </p>
                  </Link>
                </div>
              </HeroEntrance>
            </div>

            <HeroEntrance delay={0.14} className="lg:col-span-6">
              <HeroEcosystem3D />
            </HeroEntrance>
          </div>
        </div>
      </section>

      {/* SECTION 2: THE PROBLEM WE SOLVE (Hairline Editorial Grid) */}
      <section className="border-b border-[#E2E8F0] bg-[#F7F9FC] py-20 sm:py-24">
        <div className="ix-container">
          <div className="grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <div className="inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.16em] uppercase text-[#3558F7]">
                <span className="h-[2px] w-5 bg-[#3558F7]" aria-hidden="true" />
                <span>The Problem We Solve</span>
              </div>
              <h2 className="font-display text-section-title mt-4 font-bold text-[#192952]">
                Why Academic Degrees Alone No Longer Guarantee Readiness
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#475569]">
                A persistent structural divide exists between classroom theory
                and real engineering, data, and workplace hiring benchmarks.
              </p>
            </Reveal>

            <StaggerGrid className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:col-span-8">
              {problemPoints.slice(0, 4).map((point, index) => (
                <StaggerItem key={point.title}>
                  <div className="border-t-2 border-[#CBD5E1] pt-5 transition-colors hover:border-[#3558F7]">
                    <span className="text-xs font-bold tracking-[0.14em] text-[#3558F7]">
                      0{index + 1}
                    </span>
                    <h3 className="font-display mt-2 text-lg font-bold text-[#192952]">
                      {point.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      {point.description}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </section>

      {/* SECTION 3: ABOUT INNOVEXA HUB */}
      <section className="bg-white py-20 sm:py-24">
        <div className="ix-container">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <Reveal className="lg:col-span-7">
              <SectionHeading
                eyebrow="About Innovexa Hub"
                title="Born From a Builder Community to Connect Education and Employment"
              />
              <div className="mt-6 space-y-4 border-l-2 border-[#3558F7] pl-6 text-base leading-relaxed text-[#475569]">
                <p>
                  Innovexa Hub was born from a student-led builder and
                  innovation community after seeing capable graduates struggle
                  between college theory and industry hiring expectations.
                </p>
                <p>
                  Through our structured{" "}
                  <Link
                    href="/ssp"
                    className="font-semibold text-[#3558F7] hover:underline"
                  >
                    Student Pathway Program (SSP)
                  </Link>
                  , practical skill tracks, supervised &amp; partner
                  internships, and 1-to-1 mentorship, learners build skills they
                  can demonstrate and explain with confidence.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  href="/ssp"
                  className="inline-flex items-center gap-2 rounded-md bg-[#3558F7] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2445DF]"
                >
                  <span>Explore SSP Pathway</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-md bg-[#192952] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#111D3B]"
                >
                  <span>Read Our Story</span>
                </Link>
                <Link
                  href="/vision-mission"
                  className="inline-flex items-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-semibold text-[#192952] transition-colors hover:border-[#192952] hover:bg-[#F7F9FC]"
                >
                  <span>Vision &amp; Mission</span>
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-5">
              <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F7F9FC]">
                <div className="border-b border-[#E2E8F0] bg-[#192952] px-6 py-5 text-white">
                  <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#93C5FD]">
                    B2B2C Career Infrastructure
                  </div>
                  <h3 className="font-display mt-1 text-xl font-bold">
                    One Connected Network Across India
                  </h3>
                  <p className="mt-1 text-xs text-slate-300">
                    Headquartered in {siteConfig.legalEntity.headquarters} ·
                    Tamil Nadu, Karnataka &amp; Pan-India
                  </p>
                </div>

                <div className="divide-y divide-[#E2E8F0] bg-white">
                  {[
                    {
                      title: "Students",
                      text: "Practical skills, guided projects, internships & career direction.",
                      icon: Users,
                    },
                    {
                      title: "Educational Institutions",
                      text: "Industry alignment, campus assessments & employability programmes.",
                      icon: GraduationCap,
                    },
                    {
                      title: "Hiring Companies",
                      text: "Pre-vetted, practically prepared candidates with demonstrable work.",
                      icon: Building2,
                    },
                  ].map((node) => {
                    const Icon = node.icon;
                    return (
                      <div key={node.title} className="flex items-start gap-4 p-5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#EEF3FF] text-[#3558F7]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-[#192952]">
                            {node.title}
                          </div>
                          <div className="mt-0.5 text-xs leading-relaxed text-[#475569]">
                            {node.text}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SECTION 4: OUR ECOSYSTEM (Deep Corporate Navy Band #192952) */}
      <section id="our-ecosystem" className="bg-[#192952] py-20 text-white sm:py-24">
        <div className="ix-container">
          <Reveal>
            <SectionHeading
              theme="dark"
              eyebrow="Our Ecosystem"
              title="LEARN → INTERN → GET PLACED"
              description="Four interconnected stages — practical learning, real-world project internships, personalised mentorship, and employer connections — unified into one career infrastructure."
            />
          </Reveal>

          <EcosystemInteractive />
        </div>
      </section>

      {/* SECTION 5: COURSES AND SKILL DEVELOPMENT (Scaler 2-Col Track Browser) */}
      <section className="border-b border-[#E2E8F0] bg-white py-20 sm:py-24">
        <div className="ix-container">
          <Reveal>
            <SectionHeading
              eyebrow="Courses & Skill Development"
              title="Industry-Focused Technical Programmes Built Around Execution"
              description="Seven core capability tracks emphasising practical assignments, guided builds, structured assessments, and demonstrable portfolio outcomes."
              action={
                <Link
                  href="/programs"
                  className="inline-flex items-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-semibold text-[#192952] transition-colors hover:border-[#192952] hover:bg-[#F7F9FC]"
                >
                  <span>View Full Catalogue</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />
          </Reveal>

          <HomepageCoursesGrid />
        </div>
      </section>

      {/* SECTION 6: INTERNSHIPS AND REAL-WORLD PROJECTS */}
      <section className="bg-[#F7F9FC] py-20 sm:py-24">
        <div className="ix-container">
          <Reveal>
            <SectionHeading
              eyebrow="Internships & Practical Experience"
              title="Transparent Dual-Track Experience Pathways"
              description="We clearly distinguish external partner-company internships from internally supervised project simulations — giving learners honest, structured proof of work."
              action={
                <Link
                  href="/for-students#internship-application"
                  className="inline-flex items-center gap-2 rounded-md bg-[#3558F7] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2445DF]"
                >
                  <span>Explore Internship Opportunities</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />
          </Reveal>

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {internshipModels.map((model, idx) => (
              <Reveal key={model.title} delay={idx * 0.08}>
                <div
                  className={`flex h-full flex-col justify-between rounded-lg border border-[#E2E8F0] border-t-4 bg-white p-7 sm:p-8 ${idx === 0 ? "border-t-[#3558F7]" : "border-t-[#192952]"
                    }`}
                >
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-[#3558F7]">
                      <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{model.badge}</span>
                    </div>
                    <h3 className="font-display mt-3 text-2xl font-bold text-[#192952]">
                      {model.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
                      {model.description}
                    </p>

                    <ul className="mt-6 space-y-2.5">
                      {model.points.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-start gap-2.5 text-sm text-[#1E293B]"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#3558F7]"
                            aria-hidden="true"
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-[#E2E8F0] pt-4 text-xs leading-relaxed text-[#475569]">
                    {model.clarification}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: CAREER GUIDANCE, PROOF OF WORK & COMPARISON */}
      <section className="bg-white py-20 sm:py-24">
        <div className="ix-container">
          <Reveal>
            <SectionHeading
              eyebrow="Why SSP Works"
              title="Traditional Passive Courses vs. The IXHUB SSP Ecosystem"
              description="Technical skill is only half the journey. Our mentoring and proof-of-work layers help learners build, package, and defend real engineering work."
            />
          </Reveal>

          {/* Visual Comparison Matrix */}
          <Reveal className="mt-10 overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
            <div className="grid grid-cols-1 divide-y divide-[#E2E8F0] md:grid-cols-12 md:divide-x md:divide-y-0">
              <div className="bg-[#F7F9FC] p-6 md:col-span-4">
                <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#475569]">
                  What Changes
                </div>
                <div className="font-display mt-1.5 text-lg font-bold text-[#192952]">
                  From Passive Theory to Employer-Ready Proof
                </div>
              </div>
              <div className="p-6 md:col-span-4">
                <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#475569]">
                  Typical Standalone Course
                </div>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#475569]">
                  <li>• Video lectures with generic toy quizzes</li>
                  <li>• One-size-fits-all template resume</li>
                  <li>• No sprint reviews or code feedback</li>
                  <li>• Certificate without explainable work</li>
                </ul>
              </div>
              <div className="bg-[#EEF3FF]/60 p-6 md:col-span-4">
                <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#3558F7]">
                  Innovexa Hub SSP Ecosystem
                </div>
                <ul className="mt-3 space-y-2 text-xs font-medium leading-relaxed text-[#192952]">
                  <li>• Mentor-reviewed builds &amp; clean GitHub repos</li>
                  <li>• Real partner or structured simulated internships</li>
                  <li>• 1-to-1 career roadmap, LinkedIn &amp; mock interviews</li>
                  <li>• Readiness signals shared with hiring partners</li>
                </ul>
              </div>
            </div>
          </Reveal>

          {/* Sample Proof-of-Work Artifacts */}
          <StaggerGrid className="mt-10 grid gap-5 sm:grid-cols-3">
            {[
              {
                tag: "GitHub Repository",
                title: "Documented Capstone & Clean Commits",
                detail:
                  "Structured READMEs, architecture notes, and live deployments you can walk an interviewer through.",
              },
              {
                tag: "Mentor Evaluation",
                title: "Sprint Code & Analytical Reviews",
                detail:
                  "Direct rubric-based feedback on problem framing, edge cases, and technical communication.",
              },
              {
                tag: "Interview Readiness",
                title: "Mock Defence & ATS Profile",
                detail:
                  "Targeted resume positioning and practice rounds tailored to entry-level engineering and data roles.",
              },
            ].map((card) => (
              <StaggerItem key={card.title}>
                <HoverLift className="h-full">
                  <div className="h-full rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-6 transition-colors hover:border-[#3558F7]/40">
                    <span className="inline-block rounded bg-white px-2.5 py-1 text-[11px] font-bold text-[#3558F7] shadow-2xs">
                      {card.tag}
                    </span>
                    <h3 className="font-display mt-3 text-base font-bold text-[#192952]">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                      {card.detail}
                    </p>
                  </div>
                </HoverLift>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <StaggerGrid className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {mentorshipPillars.map((pillar, idx) => (
              <StaggerItem key={pillar.title}>
                <div className="border-t border-[#E2E8F0] pt-6">
                  <span className="text-xs font-bold tracking-wider text-[#3558F7]">
                    0{idx + 1}
                  </span>
                  <h3 className="font-display mt-2 text-lg font-bold text-[#192952]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {pillar.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* SECTION 8: PLACEMENT AND HIRING ECOSYSTEM */}
      <section className="bg-[#111D3B] py-20 text-white sm:py-24">
        <div className="ix-container">
          <Reveal>
            <SectionHeading
              theme="dark"
              eyebrow="Placement & Hiring Ecosystem"
              title="Helping Employers Discover Better-Prepared Talent"
              description="Our placement ecosystem focuses on readiness signals, portfolio verification, and relevant employer connections — benefiting both job seekers and hiring teams."
              action={
                <Link
                  href="/for-students#student-enquiry"
                  className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-bold text-[#192952] transition-colors hover:bg-[#EEF3FF]"
                >
                  <span>Explore Career Opportunities</span>
                  <ArrowRight
                    className="h-4 w-4 text-[#3558F7]"
                    aria-hidden="true"
                  />
                </Link>
              }
            />
          </Reveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <Reveal className="rounded-lg border border-white/15 bg-[#192952] p-7">
              <div className="text-xs font-bold tracking-wider uppercase text-[#93C5FD]">
                Value For Candidates
              </div>
              <h3 className="font-display mt-2 text-xl font-bold text-white">
                Structured Support Into Meaningful Roles
              </h3>
              <ul className="mt-5 space-y-3">
                {placementEcosystemValue.forCandidates.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-slate-200"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#93C5FD]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal
              delay={0.08}
              className="rounded-lg border border-white/15 bg-[#192952] p-7"
            >
              <div className="text-xs font-bold tracking-wider uppercase text-[#93C5FD]">
                Value For Hiring Companies
              </div>
              <h3 className="font-display mt-2 text-xl font-bold text-white">
                Pre-Vetted Readiness Over Generic Resumes
              </h3>
              <ul className="mt-5 space-y-3">
                {placementEcosystemValue.forEmployers.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-slate-200"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#93C5FD]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <div className="mt-6 rounded-md border border-white/15 bg-white/[0.05] px-5 py-4 text-xs leading-relaxed text-slate-200">
            {placementEcosystemValue.disclaimer}
          </div>
        </div>
      </section>

      {/* SECTION 9 & 10: SOLUTIONS FOR COLLEGES & EMPLOYERS */}
      <section className="bg-[#F7F9FC] py-20 sm:py-24">
        <div className="ix-container">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Section 9: For Colleges */}
            <Reveal className="flex flex-col justify-between rounded-lg border border-[#E2E8F0] bg-white p-8">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-[#3558F7]">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                  <span>Solutions for Colleges</span>
                </div>
                <h2 className="font-display mt-4 text-2xl font-bold text-[#192952] sm:text-3xl">
                  Strengthen Campus Employability &amp; Industry Alignment
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
                  Collaborate with Innovexa Hub for industry-aligned training,
                  campus skill assessments, internship pathways, student
                  development initiatives, and hackathons.
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-[#1E293B]">
                  {[
                    "Department-aligned practical training & bootcamps",
                    "Campus baseline & job-readiness skill assessments",
                    "Innovation challenges and future recruitment infrastructure",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3558F7]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <Link
                  href="/for-colleges"
                  className="inline-flex items-center gap-2 rounded-md bg-[#192952] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#111D3B]"
                >
                  <span>Partner With Innovexa Hub</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>

            {/* Section 10: For Employers */}
            <Reveal
              delay={0.08}
              className="flex flex-col justify-between rounded-lg border border-[#192952] bg-[#192952] p-8 text-white"
            >
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-[#93C5FD]">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                  <span>Solutions for Employers</span>
                </div>
                <h2 className="font-display mt-4 text-2xl font-bold text-white sm:text-3xl">
                  Build Job-Ready Talent Pipelines For Your Growing Team
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Designed for startups, MSMEs, technology firms, and
                  enterprises seeking candidates evaluated on practical skills
                  and real project execution.
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-200">
                  {[
                    "Pre-vetted entry-level & internship candidate pipelines",
                    "Role-aligned skill assessments & corporate upskilling",
                    "Hackathon-based talent discovery & Hiring-as-a-Service roadmap",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#93C5FD]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <Link
                  href="/for-employers"
                  className="inline-flex items-center gap-2 rounded-md bg-[#3558F7] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2445DF]"
                >
                  <span>Build Your Talent Pipeline</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SECTION 11: OUR LEARNING PROCESS */}
      <section className="bg-white py-20 sm:py-24">
        <div className="ix-container">
          <Reveal>
            <SectionHeading
              eyebrow="Our Learning Process"
              title="A Seven-Stage Learner Progression"
              description="From initial discovery to employer connection — every learner moves through clear, measurable milestones."
            />
          </Reveal>

          <LearningProcessTimeline />
        </div>
      </section>

      {/* SECTION 12: HACKATHONS AND INNOVATION CHALLENGES */}
      <section className="bg-[#F7F9FC] py-20 sm:py-24">
        <div className="ix-container">
          <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#192952] text-white">
            <div className="grid lg:grid-cols-12">
              <div className="p-8 sm:p-12 lg:col-span-7">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase text-[#93C5FD]">
                  <span className="h-[2px] w-5 bg-[#93C5FD]" aria-hidden="true" />
                  <span>Hackathons &amp; Innovation Challenges</span>
                </div>
                <h2 className="font-display mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Demonstrate Practical Skill Through Collaborative Building
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-200">
                  Rooted in our builder community origins, hackathons and
                  technical challenges encourage students to collaborate, ship
                  working solutions under real constraints, and build
                  verifiable problem-solving confidence.
                </p>

                <div className="mt-8 space-y-4 border-t border-white/15 pt-6">
                  {hackathonHighlights.map((item) => (
                    <div key={item.title}>
                      <h3 className="font-display text-sm font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/for-colleges#college-enquiry"
                    className="inline-flex items-center gap-2 rounded-md bg-[#3558F7] px-5 py-3 text-sm font-semibold text-white hover:bg-[#2445DF]"
                  >
                    <span>Host With Your Campus</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/for-employers#employer-enquiry"
                    className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15"
                  >
                    <span>Co-Create a Challenge</span>
                  </Link>
                </div>
              </div>

              <div className="relative min-h-[260px] lg:col-span-5">
                <Image
                  src="/images/course-software.jpg"
                  alt="Software engineering challenge workspace"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 13: FAQ */}
      <section className="bg-white py-20 sm:py-24">
        <div className="ix-container">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <Reveal className="lg:sticky lg:top-28 lg:col-span-4">
              <SectionHeading
                eyebrow="Frequently Asked Questions"
                title="Clear Answers About Innovexa Hub"
                description="Everything students, educational institutions, and employers ask before getting started."
              />
              <div className="mt-6">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#3558F7] hover:underline"
                >
                  <span>Still have questions? Talk to our team</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>

            <div className="lg:col-span-8">
              <FaqAccordion items={homepageFaqs} />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 16: FINAL CTA */}
      <section className="bg-[#192952] py-20 text-white sm:py-24">
        <div className="ix-container">
          <Reveal className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                Your Future Deserves More Than a Degree.
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                Build practical skills, gain experience and move forward with
                Innovexa Hub.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-4 sm:flex-row lg:items-center">
              <Link
                href="/for-students#student-enquiry"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#3558F7] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#2445DF]"
              >
                <span>Start Your Career Journey</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-white/25 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white hover:bg-white/15"
              >
                <span>Talk to Our Team</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
