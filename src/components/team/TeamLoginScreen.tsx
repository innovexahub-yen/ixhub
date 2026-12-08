"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Lock, ShieldCheck, UserCheck } from "lucide-react";
import { TEAM_ROLES, type TeamRole } from "@/lib/validation/team";
import type { TeamSessionInfo } from "./teamTypes";
import { inputClassName, labelClassName } from "./TeamUiPrimitives";

export function TeamLoginScreen({
  directory,
  devHintAvailable,
  onSuccess,
}: {
  directory: Array<{ name: string; role: TeamRole }>;
  devHintAvailable: boolean;
  onSuccess: (session: TeamSessionInfo) => void;
}) {
  const [name, setName] = useState(directory[0]?.name || "");
  const [role, setRole] = useState<TeamRole>(directory[0]?.role || "Admin");
  const [passcode, setPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/team/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, role, passcode }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        session?: TeamSessionInfo;
      };
      if (!res.ok || !json.ok || !json.session) {
        setError(json.error || "Sign-in failed. Check your credentials.");
        return;
      }
      onSuccess(json.session);
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-b from-[#111D3B] via-[#192952] to-[#1E3266] px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/ixhub-mark.png"
              alt="IXHUB Team"
              className="h-9 w-9 object-contain"
            />
          </div>
          <p className="text-[11px] font-bold tracking-[0.22em] text-blue-200 uppercase">
            IXHUB · Innovexa Hub
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">
            Team Operations App
          </h1>
          <p className="mt-1 text-sm text-blue-100/80">
            CRM, SSP Onboarding, Tasks, Partnerships & Placements
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-white/10 bg-white p-6 shadow-2xl sm:p-7"
        >
          {directory.length > 0 && (
            <div className="mb-5">
              <span className={labelClassName}>Quick Select Member</span>
              <div className="flex flex-wrap gap-2">
                {directory.map((member) => {
                  const active =
                    member.name.toLowerCase() === name.trim().toLowerCase();
                  return (
                    <button
                      key={member.name}
                      type="button"
                      onClick={() => {
                        setName(member.name);
                        setRole(member.role);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "border-[#3558F7] bg-[#EEF3FF] text-[#2445DF]"
                          : "border-[#E2E8F0] bg-[#F7F9FC] text-[#475569] hover:border-[#CBD5E1]"
                      }`}
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      {member.name}
                      <span className="opacity-65">({member.role})</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="team-login-name" className={labelClassName}>
                Username / Team Member Name
              </label>
              <input
                id="team-login-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. jaiakash@ixhub.in"
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="team-login-role" className={labelClassName}>
                Team Role
              </label>
              <select
                id="team-login-role"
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

            <div>
              <label htmlFor="team-login-passcode" className={labelClassName}>
                Team Passcode
              </label>
              <div className="relative">
                <input
                  id="team-login-passcode"
                  type={showPasscode ? "text" : "password"}
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter your passcode"
                  className={`${inputClassName} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((prev) => !prev)}
                  aria-label={showPasscode ? "Hide passcode" : "Show passcode"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-[#192952]"
                >
                  {showPasscode ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          {devHintAvailable && (
            <div className="mt-4 rounded-xl border border-blue-200 bg-[#EEF3FF] px-3.5 py-2.5 text-xs text-[#192952]">
              <p className="font-semibold">Local Dev Mode</p>
              <p className="mt-0.5 text-[#475569]">
                No <code className="font-mono">TEAM_ACCESS_USERS</code> or{" "}
                <code className="font-mono">TEAM_PASSCODE</code> is set in{" "}
                <code className="font-mono">.env.local</code> yet. Use passcode{" "}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-[#2445DF]">
                  ixhub-dev
                </code>{" "}
                for local testing.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#3558F7] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2445DF] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {submitting ? "Signing in..." : "Sign In to Team Workspace"}
          </button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#475569]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#3558F7]" />
            Protected by server-signed session cookies
          </p>
        </form>
      </div>
    </div>
  );
}
