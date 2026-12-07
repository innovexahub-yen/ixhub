"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle, X, ArrowRight } from "lucide-react";
import { buildWhatsAppUrl } from "@/config/site";
import { trackEvent } from "@/components/analytics/AnalyticsTracker";

export function FloatingContact() {
  const [open, setOpen] = useState(false);
  const whatsappUrl = buildWhatsAppUrl(
    "Hello Innovexa Hub team, I would like to enquire about programs, internships, or partnerships."
  );

  if (whatsappUrl) {
    return (
      <div className="fixed bottom-5 right-5 z-40">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Innovexa Hub on WhatsApp"
          onClick={() =>
            trackEvent("whatsapp_click", { location: "floating_widget" })
          }
          className="group inline-flex items-center gap-2.5 rounded-full border border-[#3558F7]/30 bg-[#192952] px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-[#192952]/30 transition-all hover:-translate-y-0.5 hover:bg-[#111D3B]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#3558F7] text-white">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="hidden sm:inline">WhatsApp Us</span>
        </a>
      </div>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <div className="mb-3 w-72 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#192952]">
              Quick Enquiry
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close quick enquiry"
              className="rounded-md p-1 text-[#475569] hover:bg-[#F7F9FC] hover:text-[#192952]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
            Choose your pathway to reach the Innovexa Hub team directly.
          </p>
          <div className="mt-3 space-y-2">
            <Link
              href="/for-students#student-enquiry"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-md border border-[#E2E8F0] bg-[#F7F9FC] px-3 py-2 text-xs font-semibold text-[#192952] hover:border-[#3558F7] hover:text-[#3558F7]"
            >
              <span>Student / Internship Enquiry</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/for-colleges#college-enquiry"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-md border border-[#E2E8F0] bg-[#F7F9FC] px-3 py-2 text-xs font-semibold text-[#192952] hover:border-[#3558F7] hover:text-[#3558F7]"
            >
              <span>College Partnership</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/for-employers#employer-enquiry"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-md border border-[#E2E8F0] bg-[#F7F9FC] px-3 py-2 text-xs font-semibold text-[#192952] hover:border-[#3558F7] hover:text-[#3558F7]"
            >
              <span>Employer Hiring Enquiry</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Open quick enquiry options"
        className="inline-flex items-center gap-2.5 rounded-full border border-[#3558F7]/30 bg-[#192952] px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-[#192952]/30 transition-all hover:-translate-y-0.5 hover:bg-[#111D3B]"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#3558F7] text-white">
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="hidden sm:inline">Connect With Us</span>
      </button>
    </div>
  );
}
