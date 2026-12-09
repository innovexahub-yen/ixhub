"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { ProgramItem } from "@/data/programs";
import { trackEvent } from "@/components/analytics/AnalyticsTracker";
import { CourseArtwork } from "@/components/programs/CourseArtwork";

interface ProgramCardProps {
  program: ProgramItem;
  compact?: boolean;
}

export function ProgramCard({ program, compact = false }: ProgramCardProps) {
  return (
    <article
      id={program.slug}
      className="group flex h-full flex-col justify-between overflow-hidden rounded-lg border border-[#E2E8F0] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3558F7]/60 hover:shadow-[0_14px_30px_-12px_rgba(25,41,82,0.16)]"
    >
      <div>
        <div className="overflow-hidden border-b border-[#E2E8F0]">
          <CourseArtwork programId={program.id} category={program.category} />
        </div>

        <div className="p-6">
          {!compact && program.deliveryFormat && (
            <div className="mb-2 inline-block rounded bg-[#EEF3FF] px-2.5 py-1 text-[11px] font-semibold text-[#3558F7]">
              {program.deliveryFormat}
            </div>
          )}
          <h3 className="font-display text-xl font-bold tracking-tight text-[#192952] transition-colors group-hover:text-[#3558F7]">
            {program.title}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
            {program.summary}
          </p>

          {!compact && program.curriculumModules && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {program.curriculumModules.map((mod, idx) => (
                <span
                  key={mod}
                  className="rounded border border-[#E2E8F0] bg-[#F7F9FC] px-2 py-0.5 text-[11px] font-medium text-[#475569]"
                >
                  {idx + 1}. {mod}
                </span>
              ))}
            </div>
          )}

          <div className="mt-5 border-t border-[#E2E8F0] pt-4">
            <div className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#192952]">
              Key Learning Focus
            </div>
            <ul className="mt-2.5 space-y-2">
              {(compact
                ? program.learningFocus.slice(0, 3)
                : program.learningFocus
              ).map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs leading-relaxed text-[#1E293B]"
                >
                  <Check
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3558F7]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {!compact && (
            <div className="mt-5 rounded-md border border-[#E2E8F0] bg-[#F7F9FC] p-3.5">
              <div className="text-[11px] font-bold tracking-wider uppercase text-[#192952]">
                Practical Outputs
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {program.practicalOutputs.map((out) => (
                  <span
                    key={out}
                    className="rounded border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11px] font-medium text-[#192952]"
                  >
                    {out}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F7F9FC] px-6 py-4">
        <Link
          href={`/for-students?program=${encodeURIComponent(
            program.title
          )}#student-enquiry`}
          onClick={() =>
            trackEvent("program_explore_click", {
              program: program.id,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-md bg-[#3558F7] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2445DF]"
        >
          <span>Enquire Now</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
        {compact && (
          <Link
            href={`/programs#${program.slug}`}
            className="text-xs font-semibold text-[#192952] transition-colors hover:text-[#3558F7]"
          >
            Explore Programme
          </Link>
        )}
      </div>
    </article>
  );
}
