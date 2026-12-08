"use client";

import React, { useMemo, useState } from "react";
import { Award, Briefcase, FileCheck2, Plus } from "lucide-react";
import { programsData } from "@/data/programs";
import { PLACEMENT_OUTCOMES, type PlacementOutcome } from "@/lib/validation/team";
import type { ClientPlacementRecord } from "./teamTypes";
import {
  getToneForValue,
  inputClassName,
  labelClassName,
  StatusBadge,
  TeamModal,
} from "./TeamUiPrimitives";

export function PlacementsView({
  placements,
  onPlacementSaved,
}: {
  placements: ClientPlacementRecord[];
  onPlacementSaved: (record: ClientPlacementRecord) => void;
}) {
  const [outcomeFilter, setOutcomeFilter] = useState<"all" | PlacementOutcome>(
    "all"
  );
  const [modalOpen, setModalOpen] = useState(false);

  const [recordId, setRecordId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [cohortBatch, setCohortBatch] = useState("Batch Dec-2026");
  const [sspTrack, setSspTrack] = useState(programsData[0]?.title || "Full Stack Development");
  const [attendancePct, setAttendancePct] = useState(90);
  const [progressPct, setProgressPct] = useState(40);
  const [resumeReady, setResumeReady] = useState<"Yes" | "No">("No");
  const [interviewCompany, setInterviewCompany] = useState("");
  const [outcome, setOutcome] = useState<PlacementOutcome>("In Training");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    if (outcomeFilter === "all") return placements;
    return placements.filter((p) => p.outcome === outcomeFilter);
  }, [placements, outcomeFilter]);

  function openCreate() {
    setRecordId("");
    setStudentName("");
    setPhone("");
    setEmail("");
    setCohortBatch("Batch Dec-2026");
    setSspTrack(programsData[0]?.title || "Full Stack Development");
    setAttendancePct(95);
    setProgressPct(25);
    setResumeReady("No");
    setInterviewCompany("");
    setOutcome("In Training");
    setNotes("");
    setError("");
    setModalOpen(true);
  }

  function openEdit(item: ClientPlacementRecord) {
    setRecordId(item.recordId);
    setStudentName(item.studentName);
    setPhone(item.phone);
    setEmail(item.email);
    setCohortBatch(item.cohortBatch);
    setSspTrack(item.sspTrack);
    setAttendancePct(item.attendancePct);
    setProgressPct(item.progressPct);
    setResumeReady(item.resumeReady);
    setInterviewCompany(item.interviewCompany);
    setOutcome(item.outcome);
    setNotes(item.notes);
    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/team/placements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recordId,
          studentName,
          phone,
          email,
          cohortBatch,
          sspTrack,
          attendancePct,
          progressPct,
          resumeReady,
          interviewCompany,
          outcome,
          notes,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        placement?: ClientPlacementRecord;
      };
      if (!res.ok || !json.ok || !json.placement) {
        setError(json.error || "Failed to save cohort placement record.");
        return;
      }
      onPlacementSaved(json.placement);
      setModalOpen(false);
    } catch {
      setError("Network error while saving record.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {(["all", ...PLACEMENT_OUTCOMES] as const).map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => setOutcomeFilter(o)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                outcomeFilter === o
                  ? "border-[#3558F7] bg-[#EEF3FF] text-[#2445DF]"
                  : "border-[#E2E8F0] bg-white text-[#475569]"
              }`}
            >
              {o === "all" ? "All Students" : o}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#3558F7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2445DF]"
        >
          <Plus className="h-4 w-4" />
          Add Student
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center">
          <p className="font-display text-base font-semibold text-[#192952]">
            No cohort & placement records yet
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Track attendance, module progress, resume readiness, and interview outcomes.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <article
              key={item.recordId}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge
                      label={item.outcome}
                      tone={getToneForValue(item.outcome)}
                    />
                    <StatusBadge label={item.cohortBatch} tone="navy" />
                    {item.resumeReady === "Yes" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <FileCheck2 className="h-3 w-3" />
                        Resume Ready
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-bold text-[#192952]">
                    {item.studentName}
                  </h3>
                  <p className="text-xs text-[#475569]">{item.sspTrack}</p>
                </div>

                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-semibold text-[#475569] hover:bg-[#F7F9FC]"
                >
                  Update
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-[#475569]">
                    <span>Attendance</span>
                    <span className="text-[#192952]">{item.attendancePct}%</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#3558F7]"
                      style={{ width: `${Math.min(100, Math.max(0, item.attendancePct))}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-[#475569]">
                    <span>Course Progress</span>
                    <span className="text-[#192952]">{item.progressPct}%</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-teal-600"
                      style={{ width: `${Math.min(100, Math.max(0, item.progressPct))}%` }}
                    />
                  </div>
                </div>
              </div>

              {(item.interviewCompany || item.notes) && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#F1F5F9] pt-2.5 text-xs text-[#475569]">
                  {item.interviewCompany && (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#192952]">
                      <Briefcase className="h-3.5 w-3.5 text-[#3558F7]" />
                      {item.interviewCompany}
                    </span>
                  )}
                  {item.notes && <span>· {item.notes}</span>}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <TeamModal
        open={modalOpen}
        title={recordId ? "Update Student Cohort & Placement" : "Add Student to Cohort"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClassName}>Student Name *</label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className={inputClassName}
              />
            </div>
            <div>
              <label className={labelClassName}>Phone *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputClassName}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClassName}>Cohort / Batch *</label>
              <input
                type="text"
                required
                value={cohortBatch}
                onChange={(e) => setCohortBatch(e.target.value)}
                className={inputClassName}
              />
            </div>
            <div>
              <label className={labelClassName}>SSP Track *</label>
              <select
                value={sspTrack}
                onChange={(e) => setSspTrack(e.target.value)}
                className={inputClassName}
              >
                {programsData.map((p) => (
                  <option key={p.id} value={p.title}>
                    {p.title}
                  </option>
                ))}
                <option value="SSP Foundation Track">SSP Foundation Track</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClassName}>Attendance % ({attendancePct}%)</label>
              <input
                type="range"
                min={0}
                max={100}
                value={attendancePct}
                onChange={(e) => setAttendancePct(Number(e.target.value))}
                className="w-full accent-[#3558F7]"
              />
            </div>
            <div>
              <label className={labelClassName}>Progress % ({progressPct}%)</label>
              <input
                type="range"
                min={0}
                max={100}
                value={progressPct}
                onChange={(e) => setProgressPct(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClassName}>Resume Ready</label>
              <select
                value={resumeReady}
                onChange={(e) => setResumeReady(e.target.value as "Yes" | "No")}
                className={inputClassName}
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>
            <div>
              <label className={labelClassName}>Placement Outcome</label>
              <select
                value={outcome}
                onChange={(e) => setOutcome(e.target.value as PlacementOutcome)}
                className={inputClassName}
              >
                {PLACEMENT_OUTCOMES.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClassName}>Interview / Placed Company</label>
            <input
              type="text"
              value={interviewCompany}
              onChange={(e) => setInterviewCompany(e.target.value)}
              placeholder="e.g. Zoho, TCS, Acme Labs"
              className={inputClassName}
            />
          </div>

          <div>
            <label className={labelClassName}>Mentor / Placement Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={inputClassName}
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-[#CBD5E1] px-4 py-2 text-xs font-semibold text-[#475569]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3558F7] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2445DF] disabled:opacity-60"
            >
              <Award className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Record"}
            </button>
          </div>
        </form>
      </TeamModal>
    </div>
  );
}
