"use client";

import React, { useMemo, useState } from "react";
import { Building2, Calendar, GraduationCap, Mail, Phone, Plus } from "lucide-react";
import {
  PARTNER_CATEGORIES,
  PARTNER_STAGES,
  type PartnerCategory,
  type PartnerStage,
} from "@/lib/validation/team";
import type { ClientPartnershipRecord } from "./teamTypes";
import {
  buildCleanPhoneTel,
  formatShortDate,
  getToneForValue,
  inputClassName,
  labelClassName,
  StatusBadge,
  TeamModal,
} from "./TeamUiPrimitives";

export function PartnershipsView({
  partnerships,
  teamMembers,
  currentUserName,
  onPartnershipSaved,
}: {
  partnerships: ClientPartnershipRecord[];
  teamMembers: string[];
  currentUserName: string;
  onPartnershipSaved: (record: ClientPartnershipRecord) => void;
}) {
  const [catFilter, setCatFilter] = useState<"all" | PartnerCategory>("all");
  const [stageFilter, setStageFilter] = useState<"all" | PartnerStage>("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [partnerId, setPartnerId] = useState("");
  const [category, setCategory] = useState<PartnerCategory>("College");
  const [organizationName, setOrganizationName] = useState("");
  const [location, setLocation] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [stage, setStage] = useState<PartnerStage>("Outreach");
  const [nextActionDate, setNextActionDate] = useState("");
  const [drivesOrRolesCount, setDrivesOrRolesCount] = useState("1");
  const [owner, setOwner] = useState(currentUserName);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    return partnerships.filter((p) => {
      if (catFilter !== "all" && p.category !== catFilter) return false;
      if (stageFilter !== "all" && p.stage !== stageFilter) return false;
      return true;
    });
  }, [partnerships, catFilter, stageFilter]);

  function openCreate() {
    setPartnerId("");
    setCategory("College");
    setOrganizationName("");
    setLocation("");
    setContactPerson("");
    setPhone("");
    setEmail("");
    setStage("Outreach");
    setNextActionDate("");
    setDrivesOrRolesCount("1");
    setOwner(currentUserName);
    setNotes("");
    setError("");
    setModalOpen(true);
  }

  function openEdit(item: ClientPartnershipRecord) {
    setPartnerId(item.partnerId);
    setCategory(item.category);
    setOrganizationName(item.organizationName);
    setLocation(item.location);
    setContactPerson(item.contactPerson);
    setPhone(item.phone);
    setEmail(item.email);
    setStage(item.stage);
    setNextActionDate(item.nextActionDate);
    setDrivesOrRolesCount(item.drivesOrRolesCount);
    setOwner(item.owner || currentUserName);
    setNotes(item.notes);
    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/team/partnerships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partnerId,
          category,
          organizationName,
          location,
          contactPerson,
          phone,
          email,
          stage,
          nextActionDate,
          drivesOrRolesCount,
          owner,
          notes,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        partnership?: ClientPartnershipRecord;
      };
      if (!res.ok || !json.ok || !json.partnership) {
        setError(json.error || "Failed to save partnership.");
        return;
      }
      onPartnershipSaved(json.partnership);
      setModalOpen(false);
    } catch {
      setError("Network error while saving partnership.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {(["all", ...PARTNER_CATEGORIES] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                catFilter === c
                  ? "bg-[#192952] text-white"
                  : "bg-[#F2F5FA] text-[#475569]"
              }`}
            >
              {c === "all" ? "All Partners" : `${c}s`}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#3558F7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2445DF]"
        >
          <Plus className="h-4 w-4" />
          Add Partner
        </button>

        <div className="flex w-full flex-wrap gap-1.5 pt-1">
          {(["all", ...PARTNER_STAGES] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStageFilter(s)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                stageFilter === s
                  ? "border-[#3558F7] bg-[#EEF3FF] text-[#2445DF]"
                  : "border-[#E2E8F0] bg-white text-[#475569]"
              }`}
            >
              {s === "all" ? "All Stages" : s}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center">
          <p className="font-display text-base font-semibold text-[#192952]">
            No partnership records yet
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Track College MoUs, campus workshops, and Employer hiring drives here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <article
              key={item.partnerId}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F2F5FA] px-2.5 py-0.5 text-[11px] font-semibold text-[#192952]">
                      {item.category === "College" ? (
                        <GraduationCap className="h-3.5 w-3.5 text-[#3558F7]" />
                      ) : (
                        <Building2 className="h-3.5 w-3.5 text-[#3558F7]" />
                      )}
                      {item.category}
                    </span>
                    <StatusBadge
                      label={item.stage}
                      tone={getToneForValue(item.stage)}
                    />
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-bold text-[#192952]">
                    {item.organizationName}
                  </h3>
                  <p className="text-xs text-[#475569]">
                    {item.contactPerson} · {item.location}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-semibold text-[#475569] hover:bg-[#F7F9FC]"
                >
                  Edit
                </button>
              </div>

              {item.notes && (
                <p className="mt-2 rounded-xl bg-[#F7F9FC] px-3 py-2 text-xs text-[#1E293B]">
                  {item.notes}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2.5 text-xs text-[#475569]">
                <div className="flex flex-wrap items-center gap-3">
                  <span>
                    Drives/Roles:{" "}
                    <strong className="text-[#192952]">
                      {item.drivesOrRolesCount || "0"}
                    </strong>
                  </span>
                  {item.nextActionDate && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#3558F7]" />
                      {formatShortDate(item.nextActionDate)}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={buildCleanPhoneTel(item.phone)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#F2F5FA] px-2.5 py-1 text-xs font-semibold text-[#192952]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#3558F7]" />
                    Call
                  </a>
                  {item.email && (
                    <a
                      href={`mailto:${item.email}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#F2F5FA] px-2.5 py-1 text-xs font-semibold text-[#192952]"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#3558F7]" />
                      Email
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <TeamModal
        open={modalOpen}
        title={partnerId ? "Update Partnership" : "Add College / Employer Partner"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClassName}>Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PartnerCategory)}
                className={inputClassName}
              >
                {PARTNER_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClassName}>Pipeline Stage *</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as PartnerStage)}
                className={inputClassName}
              >
                {PARTNER_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClassName}>Organization / College Name *</label>
            <input
              type="text"
              required
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              className={inputClassName}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClassName}>Location *</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Hosur, Tamil Nadu"
                className={inputClassName}
              />
            </div>
            <div>
              <label className={labelClassName}>Contact Person *</label>
              <input
                type="text"
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className={inputClassName}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
            <div>
              <label className={labelClassName}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClassName}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClassName}>Next Action</label>
              <input
                type="date"
                value={nextActionDate}
                onChange={(e) => setNextActionDate(e.target.value)}
                className={inputClassName}
              />
            </div>
            <div>
              <label className={labelClassName}>Drives / Roles</label>
              <input
                type="text"
                value={drivesOrRolesCount}
                onChange={(e) => setDrivesOrRolesCount(e.target.value)}
                className={inputClassName}
              />
            </div>
            <div>
              <label className={labelClassName}>Owner</label>
              <input
                type="text"
                list="ixhub-partner-owners"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className={inputClassName}
              />
              <datalist id="ixhub-partner-owners">
                {teamMembers.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className={labelClassName}>MoU / Drive Notes</label>
            <textarea
              rows={3}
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
              className="rounded-xl bg-[#3558F7] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2445DF] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Partner"}
            </button>
          </div>
        </form>
      </TeamModal>
    </div>
  );
}
