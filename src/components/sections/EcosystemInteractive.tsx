"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  Briefcase,
  Rocket,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { ecosystemStages, learningProcessSteps } from "@/data/ecosystem";
import { TabPanelMotion } from "@/components/motion/MotionPrimitives";

const stageIcons = [BookOpen, Briefcase, Rocket];

export function EcosystemInteractive() {
  const prefersReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const current = ecosystemStages[activeIdx];
  const ActiveIcon = stageIcons[activeIdx];

  return (
    <div className="mt-12 grid gap-6 lg:grid-cols-12">
      {/* Left Vertical Stage Switcher */}
      <div
        role="tablist"
        aria-label="Learn Intern Get Placed ecosystem stages"
        className="divide-y divide-white/15 overflow-hidden rounded-lg border border-white/15 bg-[#111D3B] lg:col-span-4"
      >
        {ecosystemStages.map((stage, idx) => {
          const Icon = stageIcons[idx];
          const active = idx === activeIdx;
          return (
              <button
              key={stage.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveIdx(idx)}
              className={`relative flex w-full items-start gap-4 p-6 text-left transition-colors ${
                active
                  ? "bg-white/10 text-white"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              {active && !prefersReduced && (
                <motion.div
                  layoutId="ecosystem-active-rail"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="absolute inset-y-0 left-0 w-1 bg-[#3558F7]"
                  aria-hidden="true"
                />
              )}
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${
                  active
                    ? "bg-[#3558F7] text-white"
                    : "bg-white/10 text-[#93C5FD]"
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#93C5FD]">
                  Stage {stage.step}
                </div>
                <div className="font-display mt-0.5 text-lg font-bold tracking-tight text-white">
                  {stage.label}
                </div>
                <div className="mt-1 text-xs text-slate-300">
                  {stage.headline}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right Editorial Spotlight Pane */}
      <TabPanelMotion
        panelKey={current.key}
        className="flex flex-col justify-between rounded-lg border border-white/15 bg-[#111D3B] p-7 sm:p-10 lg:col-span-8"
      >
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase text-[#93C5FD]">
            <ActiveIcon className="h-4 w-4" aria-hidden="true" />
            <span>
              Stage {current.step} · {current.label}
            </span>
          </div>
          <h3 className="font-display mt-4 text-2xl font-bold text-white sm:text-3xl">
            {current.headline}
          </h3>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-200">
            {current.description}
          </p>

          <div className="mt-8 border-t border-white/15 pt-6">
            <div className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#93C5FD]">
              Key Outcomes &amp; Deliverables
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {current.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-slate-100"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#93C5FD]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-white/15 pt-6">
          <Link
            href="/for-students"
            className="inline-flex items-center gap-2 rounded-md bg-[#3558F7] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2445DF]"
          >
            <span>Explore Student Pathway</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </TabPanelMotion>
    </div>
  );
}

export function LearningProcessTimeline() {
  const prefersReduced = useReducedMotion();
  const [selectedStep, setSelectedStep] = useState(0);
  const progress = ((selectedStep + 1) / learningProcessSteps.length) * 100;

  return (
    <div className="mt-12">
      <div className="mb-5 hidden items-center gap-3 lg:flex" aria-hidden="true">
        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#E2E8F0]">
          <motion.div
            className="h-full bg-[#3558F7]"
            animate={{ width: `${progress}%` }}
            transition={
              prefersReduced ? { duration: 0 } : { duration: 0.3, ease: "easeOut" }
            }
          />
        </div>
        <span className="text-xs font-bold text-[#3558F7]">
          Step 0{selectedStep + 1} of 0{learningProcessSteps.length}
        </span>
      </div>

      <div className="grid gap-px overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#E2E8F0] sm:grid-cols-2 lg:grid-cols-7">
        {learningProcessSteps.map((item, idx) => {
          const isActive = selectedStep === idx;
          return (
            <button
              key={item.step}
              type="button"
              onClick={() => setSelectedStep(idx)}
              className={`flex flex-col justify-between p-5 text-left transition-colors ${
                isActive
                  ? "bg-[#192952] text-white"
                  : "bg-white text-[#192952] hover:bg-[#F7F9FC]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-bold tracking-wider ${
                    isActive ? "text-[#93C5FD]" : "text-[#3558F7]"
                  }`}
                >
                  {item.step}
                </span>
                {idx < learningProcessSteps.length - 1 && (
                  <ArrowRight
                    className={`hidden h-3.5 w-3.5 lg:block ${
                      isActive ? "text-[#93C5FD]" : "text-slate-300"
                    }`}
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="font-display mt-3 text-base font-bold">
                {item.title}
              </div>
              <p
                className={`mt-1.5 text-xs leading-relaxed ${
                  isActive ? "text-slate-200" : "text-[#475569]"
                }`}
              >
                {item.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
