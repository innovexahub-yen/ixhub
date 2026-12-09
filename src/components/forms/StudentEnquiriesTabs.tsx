"use client";

import { useEffect, useState } from "react";
import { Briefcase, GraduationCap } from "lucide-react";
import { StudentEnquiryForm } from "@/components/forms/StudentEnquiryForm";
import { InternshipApplicationForm } from "@/components/forms/InternshipApplicationForm";

export function StudentEnquiriesTabs({
  initialProgram = "",
}: {
  initialProgram?: string;
}) {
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

  return (
    <div>
      {/* Anchor target for #internship-application links */}
      <div id="internship-application" className="scroll-mt-24" />

      <div
        role="tablist"
        aria-label="Student enquiry or internship application"
        className="grid grid-cols-1 gap-2 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-1.5 sm:grid-cols-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "student"}
          onClick={() => setActiveTab("student")}
          className={`flex items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-bold transition-colors ${
            activeTab === "student"
              ? "bg-[#192952] text-white shadow-xs"
              : "text-[#475569] hover:text-[#192952]"
          }`}
        >
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
          <span>Course &amp; SSP Enquiry</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "internship"}
          onClick={() => setActiveTab("internship")}
          className={`flex items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-bold transition-colors ${
            activeTab === "internship"
              ? "bg-[#192952] text-white shadow-xs"
              : "text-[#475569] hover:text-[#192952]"
          }`}
        >
          <Briefcase className="h-4 w-4" aria-hidden="true" />
          <span>Internship Application</span>
        </button>
      </div>

      <div className="mt-6 rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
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
      </div>
    </div>
  );
}
