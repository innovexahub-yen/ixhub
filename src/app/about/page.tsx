import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  GraduationCap,
  Users,
  MapPin,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { companyStoryParagraphs } from "@/data/ecosystem";
import { aboutPageData } from "@/data/audiences";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  HeroEntrance,
  HoverLift,
  Reveal,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "About Innovexa Hub",
  description:
    "Learn about Innovexa Hub, our student-led builder origins, B2B2C ecosystem model, and career infrastructure mission in Hosur, Tamil Nadu.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div>
      <section className="border-b border-[#E2E8F0] bg-[#F7F9FC] py-14 sm:py-20">
        <div className="ix-container">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <HeroEntrance className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.16em] uppercase text-[#3558F7]">
                <span className="h-[2px] w-5 bg-[#3558F7]" aria-hidden="true" />
                <span>About Innovexa Hub</span>
              </div>
              <h1 className="font-display text-hero-display mt-4 font-bold text-[#192952]">
                Connecting Practical Learning, Experience, and Employment.
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#475569]">
                {siteConfig.tagline} Innovexa Hub is the public-facing brand
                associated with {siteConfig.legalEntity.name} (
                {siteConfig.legalEntity.registrationStatus}).
              </p>
            </HeroEntrance>

            <HeroEntrance delay={0.1} className="lg:col-span-5">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-7">
                <div className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#3558F7]">
                  Organization Snapshot
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="text-xs font-semibold text-[#475569]">
                      Headquarters
                    </div>
                    <div className="font-display mt-1 text-base font-bold text-[#192952]">
                      {siteConfig.legalEntity.headquarters}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#475569]">
                      Ecosystem Model
                    </div>
                    <div className="font-display mt-1 text-base font-bold text-[#192952]">
                      B2B2C Career Hub
                    </div>
                  </div>
                  <div className="sm:col-span-2 border-t border-[#E2E8F0] pt-3 text-xs leading-relaxed text-[#475569]">
                    Serving learners, educational institutions, and employers across
                    Tamil Nadu, Karnataka &amp; Pan-India.
                  </div>
                </div>
              </div>
            </HeroEntrance>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="ix-container">
          <div className="grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <SectionHeading
                eyebrow="Our Story"
                title="Why Innovexa Hub Was Created"
              />
              <div className="mt-6 space-y-4 border-l-2 border-[#3558F7] pl-6 text-base leading-relaxed text-[#475569]">
                {companyStoryParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.1} className="space-y-6 lg:col-span-5">
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-7">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-[#3558F7]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>Geographic Footprint</span>
                </div>
                <h2 className="font-display mt-2 text-xl font-bold text-[#192952]">
                  Headquartered in {siteConfig.legalEntity.headquarters}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  Our initial regional focus covers Tamil Nadu and Karnataka,
                  with a Pan-India digital and institutional roadmap serving
                  both metropolitan hubs and Tier-2/Tier-3 cities.
                </p>

                <div className="mt-5 border-t border-[#E2E8F0] pt-5 text-xs leading-relaxed text-[#475569]">
                  <strong>Corporate Entity:</strong>{" "}
                  {siteConfig.legalEntity.name} (
                  <span className="font-semibold text-[#192952]">
                    {siteConfig.legalEntity.registrationStatus}
                  </span>
                  ), headquartered in {siteConfig.legalEntity.headquarters}.
                </div>
              </div>

              <div className="rounded-lg bg-[#192952] p-7 text-white">
                <div className="text-xs font-bold tracking-wider uppercase text-[#93C5FD]">
                  Our Brand Promise
                </div>
                <p className="font-display mt-3 text-lg font-bold leading-snug">
                  &ldquo;{aboutPageData.brandPromise}&rdquo;
                </p>
                <div className="mt-6">
                  <Link
                    href="/vision-mission"
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#93C5FD] hover:text-white hover:underline"
                  >
                    <span>Explore Vision &amp; Mission</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-[#F7F9FC] py-16 sm:py-20">
        <div className="ix-container">
          <SectionHeading
            align="center"
            eyebrow="Ecosystem Model"
            title="A Connected B2B2C Career Infrastructure"
            description="Instead of treating training, internships, and hiring as isolated products, Innovexa Hub links all three stakeholders."
          />

          <StaggerGrid className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Users,
                href: "/for-students",
                cta: "Student Pathway",
                ...aboutPageData.b2b2cPillars[0],
              },
              {
                icon: GraduationCap,
                href: "/for-colleges",
                cta: "College Partnerships",
                ...aboutPageData.b2b2cPillars[1],
              },
              {
                icon: Building2,
                href: "/for-employers",
                cta: "Employer Solutions",
                ...aboutPageData.b2b2cPillars[2],
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.actor}>
                  <HoverLift className="h-full">
                    <div className="flex h-full flex-col justify-between rounded-lg border border-[#E2E8F0] bg-white p-7 transition-all hover:border-[#3558F7]">
                      <div>
                        <div className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-[#EEF3FF] text-[#3558F7]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <h3 className="font-display mt-4 text-xl font-bold text-[#192952]">
                          {item.actor}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                          {item.role}
                        </p>
                      </div>
                      <div className="mt-6">
                        <Link
                          href={item.href}
                          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#3558F7] hover:underline"
                        >
                          <span>{item.cta}</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </HoverLift>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      <section className="border-t border-[#E2E8F0] bg-white py-16 sm:py-20">
        <div className="ix-container">
          <SectionHeading
            eyebrow="Leadership"
            title="Founding & Operations Team"
            description="Innovexa Hub is led by builders focused on practical skill development, campus partnerships, and career outcomes across Tamil Nadu, Karnataka, and India."
          />

          <StaggerGrid className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                initials: "S",
                name: "Susidharan",
                role: "Founder",
                focus: "Strategy, ecosystem growth & institutional partnerships",
              },
              {
                initials: "K",
                name: "Keerthinathan",
                role: "Founder",
                focus: "Curriculum direction, builder community & mentorship",
              },
              {
                initials: "SN",
                name: "Shreenidhi",
                role: "Founder",
                focus: "Student success, programme operations & employer outreach",
              },
              {
                initials: "J",
                name: "Jaiakash",
                role: "Platform & Operations Admin",
                focus: "Technical platform, learner workflows & systems delivery",
              },
            ].map((member) => (
              <StaggerItem key={member.name}>
                <HoverLift className="h-full">
                  <div className="h-full rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-6 transition-colors hover:border-[#3558F7]/40">
                    <div className="flex h-11 w-11 items-center justify-center rounded-md bg-[#192952] font-display text-sm font-bold text-white">
                      {member.initials}
                    </div>
                    <h3 className="font-display mt-4 text-lg font-bold text-[#192952]">
                      {member.name}
                    </h3>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#3558F7]">
                      {member.role}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                      {member.focus}
                    </p>
                  </div>
                </HoverLift>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>
    </div>
  );
}
