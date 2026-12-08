"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  Building2,
  ClipboardList,
  Download,
  GraduationCap,
  Inbox,
  LogOut,
  RefreshCw,
  Users,
} from "lucide-react";
import type { TeamRole } from "@/lib/validation/team";
import type {
  ClientEnquiryRecord,
  ClientPartnershipRecord,
  ClientPlacementRecord,
  ClientSspRecord,
  ClientStandupRecord,
  ClientTaskRecord,
  ClientTeamMemberRecord,
  ClientWorkspaceData,
  TeamSessionInfo,
  TeamTabKey,
} from "./teamTypes";
import { TeamLoginScreen } from "./TeamLoginScreen";
import { CrmEnquiriesView } from "./CrmEnquiriesView";
import { SspOnboardingView } from "./SspOnboardingView";
import { TasksStandupView } from "./TasksStandupView";
import { PartnershipsView } from "./PartnershipsView";
import { PlacementsView } from "./PlacementsView";
import { TeamMembersModal } from "./TeamMembersModal";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const TABS: Array<{
  key: TeamTabKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "crm", label: "CRM", icon: Inbox },
  { key: "ssp", label: "SSP", icon: GraduationCap },
  { key: "tasks", label: "Tasks", icon: ClipboardList },
  { key: "partners", label: "Partners", icon: Building2 },
  { key: "cohort", label: "Cohort", icon: Award },
];

export function TeamAppShell() {
  const [booting, setBooting] = useState(true);
  const [session, setSession] = useState<TeamSessionInfo | null>(null);
  const [directory, setDirectory] = useState<
    Array<{ name: string; role: TeamRole }>
  >([]);
  const [devHintAvailable, setDevHintAvailable] = useState(false);

  const [activeTab, setActiveTab] = useState<TeamTabKey>("crm");
  const [workspace, setWorkspace] = useState<ClientWorkspaceData | null>(null);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [workspaceError, setWorkspaceError] = useState("");
  const [membersModalOpen, setMembersModalOpen] = useState(false);

  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const loadWorkspace = useCallback(async () => {
    setLoadingWorkspace(true);
    setWorkspaceError("");
    try {
      const res = await fetch("/api/team/workspace", { cache: "no-store" });
      if (res.status === 401) {
        setSession(null);
        setWorkspace(null);
        return;
      }
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        workspace?: ClientWorkspaceData;
      };
      if (!res.ok || !json.ok || !json.workspace) {
        setWorkspaceError(json.error || "Unable to load workspace data.");
        return;
      }
      setWorkspace(json.workspace);
    } catch {
      setWorkspaceError("Network error while refreshing workspace.");
    } finally {
      setLoadingWorkspace(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const res = await fetch("/api/team/auth", { cache: "no-store" });
        const json = (await res.json()) as {
          authenticated?: boolean;
          session?: TeamSessionInfo | null;
          directory?: Array<{ name: string; role: TeamRole }>;
          devHintAvailable?: boolean;
        };
        if (cancelled) return;
        setDirectory(json.directory || []);
        setDevHintAvailable(Boolean(json.devHintAvailable));
        if (json.authenticated && json.session) {
          setSession(json.session);
          await loadWorkspace();
        }
      } finally {
        if (!cancelled) setBooting(false);
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [loadWorkspace]);

  const teamMemberNames = useMemo(() => {
    const names = new Set<string>();
    if (session?.name) names.add(session.name);
    for (const d of directory) names.add(d.name);
    for (const m of workspace?.members || []) names.add(m.name);
    return Array.from(names);
  }, [session, directory, workspace]);

  async function handleLogout() {
    await fetch("/api/team/auth", { method: "DELETE" });
    setSession(null);
    setWorkspace(null);
  }

  async function handleInstallPwa() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  function handleEnquiryUpdated(
    referenceId: string,
    patch: Partial<ClientEnquiryRecord>
  ) {
    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            enquiries: prev.enquiries.map((e) =>
              e.referenceId === referenceId ? { ...e, ...patch } : e
            ),
          }
        : prev
    );
  }

  function handleSspCreated(record: ClientSspRecord) {
    setWorkspace((prev) =>
      prev ? { ...prev, sspRecords: [record, ...prev.sspRecords] } : prev
    );
  }

  function handleTaskSaved(task: ClientTaskRecord) {
    setWorkspace((prev) => {
      if (!prev) return prev;
      const exists = prev.tasks.some((t) => t.taskId === task.taskId);
      return {
        ...prev,
        tasks: exists
          ? prev.tasks.map((t) => (t.taskId === task.taskId ? task : t))
          : [task, ...prev.tasks],
      };
    });
  }

  function handleStandupSaved(standup: ClientStandupRecord) {
    setWorkspace((prev) =>
      prev ? { ...prev, standups: [standup, ...prev.standups] } : prev
    );
  }

  function handlePartnershipSaved(record: ClientPartnershipRecord) {
    setWorkspace((prev) => {
      if (!prev) return prev;
      const exists = prev.partnerships.some(
        (p) => p.partnerId === record.partnerId
      );
      return {
        ...prev,
        partnerships: exists
          ? prev.partnerships.map((p) =>
              p.partnerId === record.partnerId ? record : p
            )
          : [record, ...prev.partnerships],
      };
    });
  }

  function handlePlacementSaved(record: ClientPlacementRecord) {
    setWorkspace((prev) => {
      if (!prev) return prev;
      const exists = prev.placements.some(
        (p) => p.recordId === record.recordId
      );
      return {
        ...prev,
        placements: exists
          ? prev.placements.map((p) =>
              p.recordId === record.recordId ? record : p
            )
          : [record, ...prev.placements],
      };
    });
  }

  function handleMemberSaved(member: ClientTeamMemberRecord) {
    setWorkspace((prev) => {
      if (!prev) return prev;
      const exists = prev.members.some((m) => m.memberId === member.memberId);
      return {
        ...prev,
        members: exists
          ? prev.members.map((m) =>
              m.memberId === member.memberId ? member : m
            )
          : [member, ...prev.members],
      };
    });
  }

  if (booting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#E2E8F0] border-t-[#3558F7]" />
          <p className="mt-3 text-xs font-semibold text-[#475569]">
            Loading IXHUB Team...
          </p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <TeamLoginScreen
        directory={directory}
        devHintAvailable={devHintAvailable}
        onSuccess={async (newSession) => {
          setSession(newSession);
          await loadWorkspace();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] pb-24 md:pb-10">
      {/* Top App Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#192952] text-white shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/ixhub-mark.png"
              alt="IXHUB"
              className="h-8 w-8 rounded-lg bg-white/10 p-1 object-contain"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold tracking-tight sm:text-base">
                  IXHUB Team
                </span>
                {workspace && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      workspace.storageMode === "apps_script"
                        ? "bg-emerald-500/20 text-emerald-200"
                        : "bg-amber-400/20 text-amber-200"
                    }`}
                  >
                    {workspace.storageMode === "apps_script"
                      ? "Sheets Live"
                      : "Local Dev"}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-blue-200">
                {session.name} · {session.role}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstallPwa}
                className="inline-flex items-center gap-1 rounded-xl bg-[#3558F7] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2445DF]"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Install App</span>
              </button>
            )}

            {(session.role === "Admin" || session.role === "Founder") && (
              <button
                type="button"
                onClick={() => setMembersModalOpen(true)}
                title="Manage Team Members"
                className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <Users className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Team</span>
              </button>
            )}

            <button
              type="button"
              onClick={loadWorkspace}
              disabled={loadingWorkspace}
              aria-label="Refresh workspace"
              className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loadingWorkspace ? "animate-spin" : ""}`}
              />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="rounded-xl bg-white/10 p-2 text-white hover:bg-rose-500/80"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Desktop / Tablet Tab Bar */}
        <div className="hidden border-t border-white/10 bg-[#111D3B] md:block">
          <nav
            aria-label="Team workspace navigation"
            className="mx-auto flex max-w-5xl gap-1 px-4 py-2"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-[#3558F7] text-white"
                      : "text-blue-100/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-5xl px-4 pt-4">
        {workspaceError && (
          <div
            role="alert"
            className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700"
          >
            {workspaceError}
          </div>
        )}

        {workspace?.storageMode === "local_dev" && (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
            <strong>Local Dev Storage Active:</strong> Data is saved locally in{" "}
            <code className="font-mono">.local_team/</code> until{" "}
            <code className="font-mono">GOOGLE_APPS_SCRIPT_URL</code> is
            configured in <code className="font-mono">.env.local</code>.
          </div>
        )}

        {!workspace ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-xs text-[#475569]">
            {loadingWorkspace
              ? "Syncing workspace from backend..."
              : "Tap refresh above to load your workspace."}
          </div>
        ) : (
          <>
            {activeTab === "crm" && (
              <CrmEnquiriesView
                enquiries={workspace.enquiries}
                teamMembers={teamMemberNames}
                currentUserName={session.name}
                onEnquiryUpdated={handleEnquiryUpdated}
              />
            )}

            {activeTab === "ssp" && (
              <SspOnboardingView
                sspRecords={workspace.sspRecords}
                currentUserName={session.name}
                onSspCreated={handleSspCreated}
              />
            )}

            {activeTab === "tasks" && (
              <TasksStandupView
                tasks={workspace.tasks}
                standups={workspace.standups}
                teamMembers={teamMemberNames}
                currentUserName={session.name}
                onTaskSaved={handleTaskSaved}
                onStandupSaved={handleStandupSaved}
              />
            )}

            {activeTab === "partners" && (
              <PartnershipsView
                partnerships={workspace.partnerships}
                teamMembers={teamMemberNames}
                currentUserName={session.name}
                onPartnershipSaved={handlePartnershipSaved}
              />
            )}

            {activeTab === "cohort" && (
              <PlacementsView
                placements={workspace.placements}
                onPlacementSaved={handlePlacementSaved}
              />
            )}
          </>
        )}
      </div>

      {/* Mobile Sticky Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E2E8F0] bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-semibold transition ${
                  active ? "text-[#3558F7]" : "text-[#475569]"
                }`}
              >
                <span
                  className={`rounded-full px-3 py-1 transition ${
                    active ? "bg-[#EEF3FF]" : ""
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {(session.role === "Admin" || session.role === "Founder") && workspace && (
        <TeamMembersModal
          open={membersModalOpen}
          onClose={() => setMembersModalOpen(false)}
          members={workspace.members}
          envDirectory={directory}
          onMemberSaved={handleMemberSaved}
        />
      )}
    </div>
  );
}
