"use client";

import React, { useState } from "react";
import { Shield, UserPlus } from "lucide-react";
import { TEAM_ROLES, type TeamRole } from "@/lib/validation/team";
import type { ClientTeamMemberRecord } from "./teamTypes";
import {
  inputClassName,
  labelClassName,
  StatusBadge,
  TeamModal,
} from "./TeamUiPrimitives";

export function TeamMembersModal({
  open,
  onClose,
  members,
  envDirectory,
  onMemberSaved,
}: {
  open: boolean;
  onClose: () => void;
  members: ClientTeamMemberRecord[];
  envDirectory: Array<{ name: string; role: TeamRole }>;
  onMemberSaved: (member: ClientTeamMemberRecord) => void;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState<TeamRole>("Counselor");
  const [passcode, setPasscode] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/team/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          role,
          passcode,
          active: true,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        member?: ClientTeamMemberRecord;
      };
      if (!res.ok || !json.ok || !json.member) {
        setError(json.error || "Failed to add team member.");
        return;
      }
      onMemberSaved(json.member);
      setName("");
      setPasscode("");
      setSuccessMsg(`Added ${json.member.name} (${json.member.role}) to Sheet Team Members.`);
    } catch {
      setError("Network error while adding member.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <TeamModal
      open={open}
      title="Team Access & Members"
      subtitle="Configured in .env.local + Google Sheet 'Team Members' tab"
      onClose={onClose}
    >
      <div className="space-y-5">
        <div>
          <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#192952]">
            <Shield className="h-3.5 w-3.5 text-[#3558F7]" />
            Fixed .env.local Members
          </h4>
          {envDirectory.length === 0 ? (
            <p className="mt-1.5 rounded-xl bg-[#F7F9FC] p-3 text-xs text-[#475569]">
              No fixed <code className="font-mono">TEAM_ACCESS_USERS</code> JSON
              configured in <code className="font-mono">.env.local</code>.
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {envDirectory.map((m) => (
                <StatusBadge
                  key={m.name}
                  label={`${m.name} (${m.role})`}
                  tone="navy"
                />
              ))}
            </div>
          )}
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wide text-[#192952]">
            Google Sheet Team Members ({members.length})
          </h4>
          {members.length > 0 && (
            <div className="mt-2 divide-y divide-[#F1F5F9] rounded-xl border border-[#E2E8F0]">
              {members.map((m) => (
                <div
                  key={m.memberId}
                  className="flex items-center justify-between px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#192952]">{m.name}</span>{" "}
                    <span className="text-[#475569]">· {m.role}</span>
                  </div>
                  <StatusBadge
                    label={m.active ? "Active" : "Inactive"}
                    tone={m.active ? "green" : "slate"}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleAddMember}
          className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-[#F7F9FC] p-4"
        >
          <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#192952]">
            <UserPlus className="h-3.5 w-3.5 text-[#3558F7]" />
            Add Staff Member to Sheet
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClassName}>Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClassName}
              />
            </div>
            <div>
              <label className={labelClassName}>Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as TeamRole)}
                className={inputClassName}
              >
                {TEAM_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={labelClassName}>Passcode</label>
            <input
              type="text"
              required
              minLength={4}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Min 4 characters"
              className={inputClassName}
            />
          </div>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </p>
          )}
          {successMsg && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
              {successMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-[#3558F7] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2445DF] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Member to Sheet"}
          </button>
        </form>
      </div>
    </TeamModal>
  );
}
