"use client";

import React, { useMemo, useState } from "react";
import { Calendar, CheckCircle2, ClipboardList, MessageSquarePlus, Plus } from "lucide-react";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/validation/team";
import type { ClientStandupRecord, ClientTaskRecord } from "./teamTypes";
import {
  formatShortDate,
  getToneForValue,
  inputClassName,
  labelClassName,
  StatusBadge,
  TeamModal,
} from "./TeamUiPrimitives";

export function TasksStandupView({
  tasks,
  standups,
  teamMembers,
  currentUserName,
  onTaskSaved,
  onStandupSaved,
}: {
  tasks: ClientTaskRecord[];
  standups: ClientStandupRecord[];
  teamMembers: string[];
  currentUserName: string;
  onTaskSaved: (task: ClientTaskRecord) => void;
  onStandupSaved: (standup: ClientStandupRecord) => void;
}) {
  const [subTab, setSubTab] = useState<"tasks" | "standups">("tasks");
  const [statusFilter, setStatusFilter] = useState<"all" | TaskStatus>("all");

  // Task Modal
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignee, setAssignee] = useState(currentUserName);
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState<TaskStatus>("Todo");
  const [savingTask, setSavingTask] = useState(false);
  const [taskError, setTaskError] = useState("");

  // Standup Form
  const todayIso = new Date().toISOString().slice(0, 10);
  const [standupDate, setStandupDate] = useState(todayIso);
  const [yesterday, setYesterday] = useState("");
  const [todayPlan, setTodayPlan] = useState("");
  const [blockers, setBlockers] = useState("");
  const [savingStandup, setSavingStandup] = useState(false);
  const [standupError, setStandupError] = useState("");

  const filteredTasks = useMemo(() => {
    if (statusFilter === "all") return tasks;
    return tasks.filter((t) => t.status === statusFilter);
  }, [tasks, statusFilter]);

  function openNewTask() {
    setEditingTaskId("");
    setTitle("");
    setDescription("");
    setAssignee(currentUserName);
    setPriority("Medium");
    setDueDate("");
    setStatus("Todo");
    setTaskError("");
    setTaskModalOpen(true);
  }

  function openEditTask(task: ClientTaskRecord) {
    setEditingTaskId(task.taskId);
    setTitle(task.title);
    setDescription(task.description);
    setAssignee(task.assignee);
    setPriority(task.priority);
    setDueDate(task.dueDate);
    setStatus(task.status);
    setTaskError("");
    setTaskModalOpen(true);
  }

  async function handleSaveTask(e: React.FormEvent) {
    e.preventDefault();
    setSavingTask(true);
    setTaskError("");
    try {
      const res = await fetch("/api/team/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "task",
          taskId: editingTaskId,
          title,
          description,
          assignee,
          priority,
          dueDate,
          status,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        task?: ClientTaskRecord;
      };
      if (!res.ok || !json.ok || !json.task) {
        setTaskError(json.error || "Failed to save task.");
        return;
      }
      onTaskSaved(json.task);
      setTaskModalOpen(false);
    } catch {
      setTaskError("Network error while saving task.");
    } finally {
      setSavingTask(false);
    }
  }

  async function handleQuickStatus(task: ClientTaskRecord, nextStatus: TaskStatus) {
    try {
      const res = await fetch("/api/team/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "task",
          taskId: task.taskId,
          title: task.title,
          description: task.description,
          assignee: task.assignee,
          priority: task.priority,
          dueDate: task.dueDate,
          status: nextStatus,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        task?: ClientTaskRecord;
      };
      if (res.ok && json.ok && json.task) {
        onTaskSaved(json.task);
      }
    } catch {
      // ignore quick toggle error
    }
  }

  async function handleSaveStandup(e: React.FormEvent) {
    e.preventDefault();
    setSavingStandup(true);
    setStandupError("");
    try {
      const res = await fetch("/api/team/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "standup",
          date: standupDate,
          yesterday,
          today: todayPlan,
          blockers: blockers || "None",
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        standup?: ClientStandupRecord;
      };
      if (!res.ok || !json.ok || !json.standup) {
        setStandupError(json.error || "Failed to post daily standup.");
        return;
      }
      onStandupSaved(json.standup);
      setYesterday("");
      setTodayPlan("");
      setBlockers("");
    } catch {
      setStandupError("Network error while posting standup.");
    } finally {
      setSavingStandup(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-2">
        <div className="flex flex-1 gap-1.5">
          <button
            type="button"
            onClick={() => setSubTab("tasks")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
              subTab === "tasks"
                ? "bg-[#192952] text-white"
                : "text-[#475569] hover:bg-[#F7F9FC]"
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            Task Board ({tasks.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("standups")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
              subTab === "standups"
                ? "bg-[#192952] text-white"
                : "text-[#475569] hover:bg-[#F7F9FC]"
            }`}
          >
            <MessageSquarePlus className="h-4 w-4" />
            Daily Standups ({standups.length})
          </button>
        </div>
      </div>

      {subTab === "tasks" ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(["all", ...TASK_STATUSES] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    statusFilter === s
                      ? "border-[#3558F7] bg-[#EEF3FF] text-[#2445DF]"
                      : "border-[#E2E8F0] bg-white text-[#475569]"
                  }`}
                >
                  {s === "all" ? "All Tasks" : s}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={openNewTask}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3558F7] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-[#2445DF]"
            >
              <Plus className="h-4 w-4" />
              New Task
            </button>
          </div>

          {filteredTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center">
              <p className="font-display text-base font-semibold text-[#192952]">
                No tasks in this view
              </p>
              <p className="mt-1 text-xs text-[#475569]">
                Tap &ldquo;New Task&rdquo; to assign action items across the team.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((task) => (
                <article
                  key={task.taskId}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge
                          label={task.priority}
                          tone={getToneForValue(task.priority)}
                        />
                        <StatusBadge
                          label={task.status}
                          tone={getToneForValue(task.status)}
                        />
                      </div>
                      <h3 className="mt-1.5 font-display text-base font-bold text-[#192952]">
                        {task.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEditTask(task)}
                      className="rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-semibold text-[#475569] hover:bg-[#F7F9FC]"
                    >
                      Edit
                    </button>
                  </div>

                  {task.description && (
                    <p className="mt-1.5 text-xs text-[#475569]">
                      {task.description}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2.5 text-xs text-[#475569]">
                    <div className="flex flex-wrap items-center gap-3">
                      <span>
                        Assignee:{" "}
                        <strong className="text-[#192952]">
                          {task.assignee}
                        </strong>
                      </span>
                      {task.dueDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#3558F7]" />
                          {formatShortDate(task.dueDate)}
                        </span>
                      )}
                    </div>

                    {task.status !== "Done" && (
                      <button
                        type="button"
                        onClick={() => handleQuickStatus(task, "Done")}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Done
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-4">
          <form
            onSubmit={handleSaveStandup}
            className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#192952]">
                Post Daily Standup
              </h3>
              <input
                type="date"
                value={standupDate}
                onChange={(e) => setStandupDate(e.target.value)}
                className="rounded-lg border border-[#CBD5E1] px-2.5 py-1 text-xs font-semibold text-[#192952]"
              />
            </div>

            <div>
              <label className={labelClassName}>Completed Yesterday</label>
              <textarea
                rows={2}
                required
                value={yesterday}
                onChange={(e) => setYesterday(e.target.value)}
                placeholder="Calls completed, campus outreach, student onboarding..."
                className={inputClassName}
              />
            </div>
            <div>
              <label className={labelClassName}>Focus for Today</label>
              <textarea
                rows={2}
                required
                value={todayPlan}
                onChange={(e) => setTodayPlan(e.target.value)}
                placeholder="Top priorities for today..."
                className={inputClassName}
              />
            </div>
            <div>
              <label className={labelClassName}>Blockers / Support Needed</label>
              <input
                type="text"
                value={blockers}
                onChange={(e) => setBlockers(e.target.value)}
                placeholder="None (or mention what needs help)"
                className={inputClassName}
              />
            </div>

            {standupError && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {standupError}
              </p>
            )}

            <button
              type="submit"
              disabled={savingStandup}
              className="w-full rounded-xl bg-[#3558F7] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2445DF] disabled:opacity-60"
            >
              {savingStandup ? "Posting..." : "Submit Standup Check-in"}
            </button>
          </form>

          <div className="space-y-3">
            {standups.map((item) => (
              <article
                key={item.standupId}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold text-[#192952]">
                      {item.memberName}
                    </span>
                    <StatusBadge label={item.role} tone="blue" />
                  </div>
                  <span className="text-xs font-medium text-[#475569]">
                    {formatShortDate(item.date)}
                  </span>
                </div>
                <dl className="mt-2.5 space-y-1.5 text-xs">
                  <div>
                    <dt className="font-semibold text-[#475569]">Yesterday:</dt>
                    <dd className="text-[#1E293B]">{item.yesterday}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#475569]">Today:</dt>
                    <dd className="text-[#1E293B]">{item.today}</dd>
                  </div>
                  {item.blockers && item.blockers.toLowerCase() !== "none" && (
                    <div className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-amber-900">
                      <dt className="font-semibold">Blocker:</dt>
                      <dd>{item.blockers}</dd>
                    </div>
                  )}
                </dl>
              </article>
            ))}
          </div>
        </div>
      )}

      <TeamModal
        open={taskModalOpen}
        title={editingTaskId ? "Edit Team Task" : "New Team Task"}
        onClose={() => setTaskModalOpen(false)}
      >
        <form onSubmit={handleSaveTask} className="space-y-3.5">
          <div>
            <label className={labelClassName}>Task Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Follow up with Adhiyamaan College TPO"
              className={inputClassName}
            />
          </div>
          <div>
            <label className={labelClassName}>Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Task checklist or context..."
              className={inputClassName}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClassName}>Assignee *</label>
              <input
                type="text"
                required
                list="ixhub-task-assignees"
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className={inputClassName}
              />
              <datalist id="ixhub-task-assignees">
                {teamMembers.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>
            <div>
              <label className={labelClassName}>Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={inputClassName}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClassName}>Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className={inputClassName}
              >
                {TASK_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClassName}>Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className={inputClassName}
              >
                {TASK_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {taskError && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {taskError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="rounded-xl border border-[#CBD5E1] px-4 py-2 text-xs font-semibold text-[#475569]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingTask}
              className="rounded-xl bg-[#3558F7] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2445DF] disabled:opacity-60"
            >
              {savingTask ? "Saving..." : "Save Task"}
            </button>
          </div>
        </form>
      </TeamModal>
    </div>
  );
}
