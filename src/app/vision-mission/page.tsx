import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Flag } from "lucide-react";
import { aboutPageData } from "@/data/audiences";
import { futureInitiatives } from "@/data/ecosystem";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  HeroEntrance,
  HoverLift,
  Reveal,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "Vision and Mission",
  description:
    "Discover Innovexa Hub's vision to build India's default career and talent infrastructure and our mission to make students industry-ready.",
  alternates: { canonical: "/vision-mission" },
};

export default function VisionMissionPage() {
  return (
    <div>
      <section className="bg-[#192952] py-16 text-white sm:py-24">
        <HeroEntrance className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] uppercase text-[#93C5FD]">
            Vision &amp; Mission
          </span>
          <h1 className="font-display text-hero-display mt-5 font-bold">
            Eliminating the Gap Between Academic Degrees and Industry Readiness.
          </h1>
          <p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-slate-200">
            {aboutPageData.vision}
          </p>
        </HeroEntrance>
      </section>

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            <Reveal className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-8 sm:p-10">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-[#3558F7] text-white">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display mt-5 text-2xl font-bold text-[#192952]">
                Our Vision
              </h2>
              <p className="mt-3 text-base font-bold text-[#192952]">
                {aboutPageData.vision}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#475569] sm:text-base">
                {aboutPageData.visionExpanded}
              </p>
            </Reveal>

            <Reveal
              delay={0.08}
              className="rounded-lg bg-[#192952] p-8 text-white sm:p-10"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-white text-[#192952]">
                <Flag className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display mt-5 text-2xl font-bold text-white">
                Our Mission
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-200 sm:text-lg">
                {aboutPageData.mission}
              </p>
              <div className="mt-8 rounded-md border border-white/15 bg-[#111D3B] p-5">
                <div className="text-xs font-bold tracking-wider uppercase text-[#93C5FD]">
                  Brand Promise
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                  {aboutPageData.brandPromise} We avoid guaranteed employment
                  claims and focus instead on verifiable skills and genuine
                  readiness.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-[#F7F9FC] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Long-Term Direction"
            title="Building the Future of Career Infrastructure."
            description="Planned and evolving initiatives that expand our core ecosystem into comprehensive talent infrastructure across India."
          />

          <StaggerGrid className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {futureInitiatives.map((item) => (
              <StaggerItem key={item.title}>
                <HoverLift className="h-full">
                  <div className="h-full rounded-lg border border-[#E2E8F0] bg-white p-6 transition-colors hover:border-[#3558F7]/40">
                    <span className="inline-block rounded bg-[#EEF3FF] px-2.5 py-1 text-[11px] font-bold text-[#3558F7]">
                      {item.tag}
                    </span>
                    <h3 className="font-display mt-4 text-lg font-bold text-[#192952]">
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

          <div className="mt-12 text-center">
            <Link
              href="/for-students#student-enquiry"
              className="inline-flex items-center gap-2 rounded-md bg-[#3558F7] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#2445DF]"
            >
              <span>Start Your Career Journey</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
