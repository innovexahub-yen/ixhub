"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  Search,
  UserPlus,
} from "lucide-react";
import { CRM_STATUSES, type CrmStatus } from "@/lib/validation/team";
import type { ClientEnquiryRecord } from "./teamTypes";
import {
  buildCleanPhoneTel,
  buildWhatsAppLink,
  formatShortDate,
  getToneForValue,
  inputClassName,
  labelClassName,
  StatusBadge,
  TeamModal,
} from "./TeamUiPrimitives";

export function CrmEnquiriesView({
  enquiries,
  teamMembers,
  currentUserName,
  onEnquiryUpdated,
}: {
  enquiries: ClientEnquiryRecord[];
  teamMembers: string[];
  currentUserName: string;
  onEnquiryUpdated: (
    referenceId: string,
    patch: Partial<ClientEnquiryRecord>
  ) => void;
}) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | CrmStatus>("all");
  const [editing, setEditing] = useState<ClientEnquiryRecord | null>(null);
  const [detailRecord, setDetailRecord] = useState<ClientEnquiryRecord | null>(
    null
  );

  // Form state
  const [status, setStatus] = useState<CrmStatus>("New");
  const [assignedTo, setAssignedTo] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [callNotes, setCallNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const stats = useMemo(() => {
    const counts = { total: enquiries.length, newCount: 0, qualified: 0, enrolled: 0 };
    for (const item of enquiries) {
      if (item.status === "New") counts.newCount += 1;
      if (item.status === "Qualified") counts.qualified += 1;
      if (item.status === "Enrolled") counts.enrolled += 1;
    }
    return counts;
  }, [enquiries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (typeFilter !== "all" && item.enquiryType !== typeFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.primaryName.toLowerCase().includes(q) ||
        item.organization.toLowerCase().includes(q) ||
        item.referenceId.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [enquiries, search, typeFilter, statusFilter]);

  function openEditModal(record: ClientEnquiryRecord) {
    setEditing(record);
    setStatus(record.status);
    setAssignedTo(record.assignedTo || currentUserName);
    setFollowUpDate(record.followUpDate || "");
    setCallNotes(record.callNotes || "");
    setSaveError("");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setSaveError("");

    try {
      const res = await fetch("/api/team/crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referenceId: editing.referenceId,
          enquiryType: editing.enquiryType,
          status,
          assignedTo,
          followUpDate,
          callNotes,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        updatedAt?: string;
      };
      if (!res.ok || !json.ok) {
        setSaveError(json.error || "Failed to update CRM record.");
        return;
      }

      onEnquiryUpdated(editing.referenceId, {
        status,
        assignedTo,
        followUpDate,
        callNotes,
        updatedBy: currentUserName,
        updatedAt: json.updatedAt || new Date().toISOString(),
      });
      setEditing(null);
    } catch {
      setSaveError("Network error while saving CRM follow-up.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#475569]">
            Total Leads
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-[#192952]">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-[#C7D7FE] bg-[#EEF3FF] p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#2445DF]">
            New
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-[#2445DF]">
            {stats.newCount}
          </p>
        </div>
        <div className="rounded-2xl border border-teal-200 bg-teal-50 p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-800">
            Qualified
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-teal-800">
            {stats.qualified}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-800">
            Enrolled
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-800">
            {stats.enrolled}
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, college, company, or IXH ref..."
            className={`${inputClassName} pl-10`}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["all", "student", "internship", "college", "employer", "general"] as const).map(
            (type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${
                  typeFilter === type
                    ? "bg-[#192952] text-white"
                    : "bg-[#F2F5FA] text-[#475569] hover:bg-slate-200"
                }`}
              >
                {type}
              </button>
            )
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["all", ...CRM_STATUSES] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                statusFilter === s
                  ? "border-[#3558F7] bg-[#EEF3FF] text-[#2445DF]"
                  : "border-[#E2E8F0] bg-white text-[#475569]"
              }`}
            >
              {s === "all" ? "All Statuses" : s}
            </button>
          ))}
        </div>
      </div>

      {/* Enquiry Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center">
          <p className="font-display text-base font-semibold text-[#192952]">
            No enquiries match these filters
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Website form submissions from Students, Colleges, and Employers
            appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <article
              key={item.referenceId}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#3558F7]">
                      {item.referenceId}
                    </span>
                    <StatusBadge
                      label={item.enquiryType.toUpperCase()}
                      tone="navy"
                    />
                    <StatusBadge
                      label={item.status}
                      tone={getToneForValue(item.status)}
                    />
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-bold text-[#192952]">
                    {item.primaryName}
                  </h3>
                  {item.organization && (
                    <p className="text-xs font-medium text-[#475569]">
                      {item.organization}
                    </p>
                  )}
                </div>
                <span className="text-[11px] text-[#475569]">
                  {formatShortDate(item.timestamp)}
                </span>
              </div>

              {item.summary && (
                <p className="mt-2 line-clamp-2 rounded-xl bg-[#F7F9FC] px-3 py-2 text-xs text-[#1E293B]">
                  {item.summary}
                </p>
              )}

              {(item.assignedTo || item.followUpDate || item.callNotes) && (
                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475569]">
                  {item.assignedTo && (
                    <span>
                      Owner:{" "}
                      <strong className="text-[#192952]">
                        {item.assignedTo}
                      </strong>
                    </span>
                  )}
                  {item.followUpDate && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#3558F7]" />
                      Follow-up: {formatShortDate(item.followUpDate)}
                    </span>
                  )}
                  {item.callNotes && (
                    <span className="w-full truncate text-[#475569]">
                      Note: {item.callNotes}
                    </span>
                  )}
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3">
                <div className="flex items-center gap-2">
                  {item.phone && (
                    <>
                      <a
                        href={buildCleanPhoneTel(item.phone)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#F2F5FA] px-2.5 py-1.5 text-xs font-semibold text-[#192952] hover:bg-slate-200"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#3558F7]" />
                        Call
                      </a>
                      <a
                        href={buildWhatsAppLink(item.phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    </>
                  )}
                  {item.email && (
                    <a
                      href={`mailto:${item.email}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#F2F5FA] px-2.5 py-1.5 text-xs font-semibold text-[#192952] hover:bg-slate-200"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#3558F7]" />
                      Email
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailRecord(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F7F9FC]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#3558F7] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2445DF]"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Update CRM
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Update CRM Modal */}
      <TeamModal
        open={Boolean(editing)}
        title={editing ? `Update CRM — ${editing.primaryName}` : "Update CRM"}
        subtitle={editing?.referenceId}
        onClose={() => setEditing(null)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className={labelClassName}>Lead Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as CrmStatus)}
              className={inputClassName}
            >
              {CRM_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClassName}>Assigned Counselor / Owner</label>
            <input
              type="text"
              list="ixhub-team-assignees"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              placeholder="Team member name"
              className={inputClassName}
            />
            <datalist id="ixhub-team-assignees">
              {teamMembers.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </div>

          <div>
            <label className={labelClassName}>Next Follow-up Date</label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className={inputClassName}
            />
          </div>

          <div>
            <label className={labelClassName}>Call / Follow-up Notes</label>
            <textarea
              rows={4}
              value={callNotes}
              onChange={(e) => setCallNotes(e.target.value)}
              placeholder="Summarize discussion, batch interest, fee clarity, or next step..."
              className={inputClassName}
            />
          </div>

          {saveError && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {saveError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-[#CBD5E1] px-4 py-2.5 text-xs font-semibold text-[#475569]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#3558F7] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2445DF] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save CRM Update"}
            </button>
          </div>
        </form>
      </TeamModal>

      {/* Full Details Modal */}
      <TeamModal
        open={Boolean(detailRecord)}
        title={detailRecord?.primaryName || "Enquiry Details"}
        subtitle={detailRecord?.referenceId}
        onClose={() => setDetailRecord(null)}
      >
        {detailRecord && (
          <dl className="divide-y divide-[#F1F5F9] text-xs">
            {Object.entries(detailRecord.rawFields)
              .filter(([k, v]) => !k.startsWith("_") && v)
              .map(([key, value]) => (
                <div key={key} className="grid grid-cols-3 gap-2 py-2">
                  <dt className="font-semibold text-[#475569]">{key}</dt>
                  <dd className="col-span-2 break-words text-[#192952]">
                    {value}
                  </dd>
                </div>
              ))}
          </dl>
        )}
      </TeamModal>
    </div>
  );
}
