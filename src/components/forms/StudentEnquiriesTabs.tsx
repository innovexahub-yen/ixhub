"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Briefcase, GraduationCap } from "lucide-react";
import { StudentEnquiryForm } from "@/components/forms/StudentEnquiryForm";
import { InternshipApplicationForm } from "@/components/forms/InternshipApplicationForm";
import { TabPanelMotion } from "@/components/motion/MotionPrimitives";

export function StudentEnquiriesTabs({
  initialProgram = "",
}: {
  initialProgram?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<"student" | "internship">(
    "student"
  );

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash === "#internship-application") {
        setActiveTab("internship");
      } else if (window.location.hash === "#student-enquiry") {
        setActiveTab("student");
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const tabs = [
    {
      key: "student" as const,
      label: "Course & SSP Enquiry",
      icon: GraduationCap,
    },
    {
      key: "internship" as const,
      label: "Internship Application",
      icon: Briefcase,
    },
  ];

  return (
    <div>
      {/* Anchor target for #internship-application links */}
      <div id="internship-application" className="scroll-mt-24" />

      <div
        role="tablist"
        aria-label="Student enquiry or internship application"
        className="grid grid-cols-1 gap-2 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-1.5 sm:grid-cols-2"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.key)}
              className={`relative flex items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-bold transition-colors ${
                active ? "text-white" : "text-[#475569] hover:text-[#192952]"
              }`}
            >
              {active && (
                <motion.div
                  layoutId={prefersReduced ? undefined : "student-form-tab"}
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="absolute inset-0 rounded-md bg-[#192952] shadow-xs"
                  aria-hidden="true"
                />
              )}
              <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <TabPanelMotion
        panelKey={activeTab}
        className="mt-6 rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8"
      >
        {activeTab === "student" ? (
          <>
            <div className="mb-6 border-b border-[#E2E8F0] pb-4">
              <h3 className="font-display text-xl font-bold text-[#192952]">
                Course, SSP &amp; Career Guidance Enquiry
              </h3>
              <p className="mt-1 text-sm text-[#475569]">
                Share your background and preferred track. Our team will connect
                with cohort and readiness guidance.
              </p>
            </div>
            <StudentEnquiryForm
              initialProgram={initialProgram}
              sourcePage="/for-students"
            />
          </>
        ) : (
          <>
            <div className="mb-6 border-b border-[#E2E8F0] pb-4">
              <h3 className="font-display text-xl font-bold text-[#192952]">
                Apply for Real or Simulated Internships
              </h3>
              <p className="mt-1 text-sm text-[#475569]">
                Indicate whether you prefer external partner-company
                internships, supervised project sprints, or both pathways.
              </p>
            </div>
            <InternshipApplicationForm sourcePage="/for-students#internship-application" />
          </>
        )}
      </TabPanelMotion>
    </div>
  );
}
