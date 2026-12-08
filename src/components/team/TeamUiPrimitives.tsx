"use client";

import React from "react";
import { X } from "lucide-react";

export const inputClassName =
  "w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#192952] placeholder:text-slate-400 focus:border-[#3558F7] focus:outline-none focus:ring-2 focus:ring-[#3558F7]/20";

export const labelClassName =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#475569]";

export function StatusBadge({
  label,
  tone = "slate",
}: {
  label: string;
  tone?: "blue" | "teal" | "amber" | "green" | "rose" | "slate" | "navy";
}) {
  const tones: Record<typeof tone, string> = {
    blue: "bg-[#EEF3FF] text-[#2445DF] border-[#C7D7FE]",
    teal: "bg-teal-50 text-teal-800 border-teal-200",
    amber: "bg-amber-50 text-amber-800 border-amber-200",
    green: "bg-emerald-50 text-emerald-800 border-emerald-200",
    rose: "bg-rose-50 text-rose-800 border-rose-200",
    slate: "bg-slate-100 text-slate-700 border-slate-200",
    navy: "bg-[#192952] text-white border-[#192952]",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tones[tone]}`}
    >
      {label}
    </span>
  );
}

export function getToneForValue(
  value: string
): "blue" | "teal" | "amber" | "green" | "rose" | "slate" | "navy" {
  switch (value) {
    case "New":
    case "Todo":
    case "Outreach":
    case "In Training":
      return "blue";
    case "Contacted":
    case "In Progress":
    case "Meeting":
    case "Shortlisted":
      return "amber";
    case "Qualified":
    case "Review":
    case "MoU":
    case "Offered":
      return "teal";
    case "Enrolled":
    case "Done":
    case "Active":
    case "Placed":
      return "green";
    case "Urgent":
    case "High":
    case "Dropped":
      return "rose";
    case "Closed":
    case "Paused":
      return "slate";
    default:
      return "slate";
  }
}

export function TeamModal({
  open,
  title,
  subtitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#111D3B]/60 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#E2E8F0] bg-white px-5 py-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#192952]">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#475569]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#192952]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function formatShortDate(isoOrDate: string): string {
  if (!isoOrDate) return "—";
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function buildCleanPhoneTel(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function buildWhatsAppLink(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}`;
}
