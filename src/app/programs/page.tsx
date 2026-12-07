import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { ProgramsExplorer } from "@/components/programs/ProgramsExplorer";
import { HeroEntrance } from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "Courses and Programs",
  description:
    "Explore Innovexa Hub's career-focused technical programmes in AI/ML, Data Science, Full Stack Development, Python, Cloud Computing, Cybersecurity, and Data Analytics.",
  alternates: { canonical: "/programs" },
};

export default function ProgramsPage() {
  return (
    <div>
      <section className="border-b border-[#E2E8F0] bg-[#F7F9FC] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <HeroEntrance className="max-w-3xl">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-bold tracking-[0.16em] uppercase text-[#3558F7]">
              <span className="h-[2px] w-5 bg-[#3558F7]" aria-hidden="true" />
              <span>Courses &amp; Skill Development</span>
            </div>
            <h1 className="font-display text-hero-display mt-4 font-bold text-[#192952]">
              Practical Programmes Built for{" "}
              <span className="text-[#3558F7]">Industry Readiness.</span>
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-[#475569]">
              Each programme emphasises hands-on assignments, guided projects,
              assessments, and demonstrable proof-of-work rather than passive
              lecture viewing.
            </p>
          </HeroEntrance>

          <div className="mt-8 rounded-lg border border-[#E2E8F0] bg-white p-4 text-xs leading-relaxed text-[#475569] sm:flex sm:items-center sm:justify-between sm:gap-4 sm:text-sm">
            <div className="flex items-start gap-2.5 sm:items-center">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3558F7] sm:mt-0" />
              <span>
                Batch schedules, delivery formats, and detailed syllabus tracks
                are shared directly upon enquiry so you receive confirmed
                cohort details.
              </span>
            </div>
            <Link
              href="/for-students#student-enquiry"
              className="mt-3 inline-flex shrink-0 items-center gap-1.5 font-bold text-[#3558F7] hover:underline sm:mt-0"
            >
              <span>Request Programme Details</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProgramsExplorer />
        </div>
      </section>
    </div>
  );
}
