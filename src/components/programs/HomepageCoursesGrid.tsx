"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { programsData } from "@/data/programs";
import { trackEvent } from "@/components/analytics/AnalyticsTracker";

const imageById: Record<string, string> = {
  "ai-ml": "/images/course-ai-data.jpg",
  "data-science": "/images/course-ai-data.jpg",
  "data-analytics": "/images/course-ai-data.jpg",
  "full-stack": "/images/course-software.jpg",
  python: "/images/course-software.jpg",
  "cloud-computing": "/images/hero-workspace.jpg",
  cybersecurity: "/images/course-software.jpg",
};

/**
 * Scaler-inspired 2-column Track Browser:
 * Left rail selects among the 7 career tracks; right spotlight shows real photography,
 * curriculum emphasis, practical deliverables, and direct enquiry action.
 */
export function HomepageCoursesGrid() {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const selected = programsData[activeIndex];
  const imgSrc = imageById[selected.id] || "/images/course-software.jpg";

  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-12">
      {/* Left Track Selector Rail */}
      <div
        role="tablist"
        aria-label="Career program tracks"
        className="divide-y divide-[#E2E8F0] overflow-hidden rounded-lg border border-[#E2E8F0] bg-white lg:col-span-4"
      >
        {programsData.map((program, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={program.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveIndex(idx)}
              className={`flex w-full items-center justify-between gap-3 border-l-4 px-5 py-4 text-left transition-colors ${
                active
                  ? "border-l-[#3558F7] bg-[#F7F9FC] text-[#192952]"
                  : "border-l-transparent bg-white text-[#475569] hover:bg-[#F7F9FC] hover:text-[#192952]"
              }`}
            >
              <div>
                <div className="text-[11px] font-bold tracking-wider uppercase text-[#3558F7]">
                  {program.category}
                </div>
                <div className="font-display mt-0.5 text-sm font-bold sm:text-base">
                  {program.title}
                </div>
              </div>
              <ArrowRight
                className={`h-4 w-4 shrink-0 transition-transform ${
                  active ? "translate-x-0.5 text-[#3558F7]" : "text-slate-300"
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      {/* Right Spotlight Panel */}
      <motion.div
        key={selected.id}
        initial={prefersReduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="overflow-hidden rounded-lg border border-[#192952] bg-[#192952] text-white lg:col-span-8"
      >
        <div className="grid h-full lg:grid-cols-12">
          <div className="relative aspect-[16/10] lg:col-span-5 lg:aspect-auto">
            <Image
              src={imgSrc}
              alt={selected.title}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#192952]/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#192952]/40"
              aria-hidden="true"
            />
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              <span className="inline-block text-[11px] font-bold tracking-[0.14em] uppercase text-[#93C5FD]">
                {selected.category}
              </span>
              <h3 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
                {selected.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                {selected.summary}
              </p>

              <div className="mt-6 border-t border-white/15 pt-5">
                <div className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#93C5FD]">
                  Core Practical Focus
                </div>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {selected.learningFocus.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs leading-relaxed text-slate-100"
                    >
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#93C5FD]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {selected.practicalOutputs.map((out) => (
                  <span
                    key={out}
                    className="rounded border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-100"
                  >
                    {out}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/15 pt-5">
              <Link
                href={`/for-students?program=${encodeURIComponent(
                  selected.title
                )}#student-enquiry`}
                onClick={() =>
                  trackEvent("program_explore_click", {
                    program: selected.id,
                  })
                }
                className="inline-flex items-center gap-2 rounded-md bg-[#3558F7] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2445DF]"
              >
                <span>Enquire Now</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={`/programs#${selected.slug}`}
                className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
              >
                <span>Explore Programme</span>
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
