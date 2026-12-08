import React, { useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { saveDailyStandup, saveTeamTask } from "../lib/api";
import { useKeyboardHeight } from "../lib/keyboard";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type StandupRecord,
  type TaskPriority,
  type TaskRecord,
  type TaskStatus,
} from "../lib/types";
import { colors, radius, spacing } from "../theme/tokens";
import {
  Card,
  DateField,
  EmptyState,
  Field,
  FilterChip,
  formatShortDate,
  PrimaryButton,
  SecondaryButton,
  SheetModal,
  StatusBadge,
  toneForStatus,
} from "../components/UiPrimitives";

export function TasksScreen({
  tasks,
  standups,
  currentUserName,
  refreshing,
  onRefresh,
  onTaskSaved,
  onStandupSaved,
}: {
  tasks: TaskRecord[];
  standups: StandupRecord[];
  currentUserName: string;
  refreshing: boolean;
  onRefresh: () => void;
  onTaskSaved: (task: TaskRecord) => void;
  onStandupSaved: (standup: StandupRecord) => void;
}) {
  const keyboardHeight = useKeyboardHeight();
  const [subTab, setSubTab] = useState<"tasks" | "standups">("tasks");
  const [statusFilter, setStatusFilter] = useState<"all" | TaskStatus>("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [taskId, setTaskId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignee, setAssignee] = useState(currentUserName);
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState<TaskStatus>("Todo");
  const [savingTask, setSavingTask] = useState(false);
  const [taskError, setTaskError] = useState("");

  const todayIso = new Date().toISOString().slice(0, 10);
  const [standupDate, setStandupDate] = useState(todayIso);
  const [yesterday, setYesterday] = useState("");
  const [todayPlan, setTodayPlan] = useState("");
  const [blockers, setBlockers] = useState("");
  const [savingStandup, setSavingStandup] = useState(false);
  const [standupError, setStandupError] = useState("");

  const filtered = useMemo(() => {
    if (statusFilter === "all") return tasks;
    return tasks.filter((t) => t.status === statusFilter);
  }, [tasks, statusFilter]);

  function openNewTask() {
    setTaskId("");
    setTitle("");
    setDescription("");
    setAssignee(currentUserName);
    setPriority("Medium");
    setDueDate("");
    setStatus("Todo");
    setTaskError("");
    setModalOpen(true);
  }

  function openEditTask(t: TaskRecord) {
    setTaskId(t.taskId);
    setTitle(t.title);
    setDescription(t.description);
    setAssignee(t.assignee);
    setPriority(t.priority);
    setDueDate(t.dueDate);
    setStatus(t.status);
    setTaskError("");
    setModalOpen(true);
  }

  async function handleSaveTask() {
    if (title.trim().length < 2) {
      setTaskError("Enter a task title (at least 2 characters).");
      return;
    }
    if (!assignee.trim()) {
      setTaskError("Enter an assignee name.");
      return;
    }
    setSavingTask(true);
    setTaskError("");
    try {
      const res = await saveTeamTask({
        taskId,
        title,
        description,
        assignee,
        priority,
        dueDate,
        status,
      });
      onTaskSaved(res.task);
      setModalOpen(false);
    } catch (err) {
      setTaskError(err instanceof Error ? err.message : "Failed to save task.");
    } finally {
      setSavingTask(false);
    }
  }

  async function markDone(task: TaskRecord) {
    try {
      const res = await saveTeamTask({
        taskId: task.taskId,
        title: task.title,
        description: task.description,
        assignee: task.assignee,
        priority: task.priority,
        dueDate: task.dueDate,
        status: "Done",
      });
      onTaskSaved(res.task);
    } catch {
      // ignore quick action failure
    }
  }

  async function handlePostStandup() {
    if (yesterday.trim().length < 2 || todayPlan.trim().length < 2) {
      setStandupError("Fill in both Yesterday and Today updates.");
      return;
    }
    setSavingStandup(true);
    setStandupError("");
    try {
      const res = await saveDailyStandup({
        date: standupDate,
        yesterday,
        today: todayPlan,
        blockers: blockers || "None",
      });
      onStandupSaved(res.standup);
      setYesterday("");
      setTodayPlan("");
      setBlockers("");
    } catch (err) {
      setStandupError(
        err instanceof Error ? err.message : "Failed to submit standup."
      );
    } finally {
      setSavingStandup(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(32, keyboardHeight + 32) },
      ]}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.cobalt}
        />
      }
    >
      <View style={styles.segmentWrap}>
        <Pressable
          onPress={() => setSubTab("tasks")}
          style={[
            styles.segmentBtn,
            subTab === "tasks" && styles.segmentBtnActive,
          ]}
        >
          <Text
            style={[
              styles.segmentText,
              subTab === "tasks" && styles.segmentTextActive,
            ]}
          >
            Task Board ({tasks.length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setSubTab("standups")}
          style={[
            styles.segmentBtn,
            subTab === "standups" && styles.segmentBtnActive,
          ]}
        >
          <Text
            style={[
              styles.segmentText,
              subTab === "standups" && styles.segmentTextActive,
            ]}
          >
            Standups ({standups.length})
          </Text>
        </Pressable>
      </View>

      {subTab === "tasks" ? (
        <>
          <View style={styles.toolbarRow}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {(["all", ...TASK_STATUSES] as const).map((s) => (
                <FilterChip
                  key={s}
                  label={s === "all" ? "All" : s}
                  active={statusFilter === s}
                  onPress={() => setStatusFilter(s)}
                />
              ))}
            </ScrollView>
            <Pressable onPress={openNewTask} style={styles.addBtn}>
              <Feather name="plus" size={16} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Task</Text>
            </Pressable>
          </View>

          {filtered.length === 0 ? (
            <EmptyState
              icon="check-square"
              title="No tasks here"
              description="Create a task to assign follow-ups, campus visits, or onboarding deliverables."
            />
          ) : (
            <View style={styles.list}>
              {filtered.map((task) => (
                <Card key={task.taskId}>
                  <View style={styles.cardTop}>
                    <View style={styles.badgeRow}>
                      <StatusBadge
                        label={task.priority}
                        tone={toneForStatus(task.priority)}
                      />
                      <StatusBadge
                        label={task.status}
                        tone={toneForStatus(task.status)}
                      />
                    </View>
                    <Pressable
                      onPress={() => openEditTask(task)}
                      style={styles.editBtn}
                    >
                      <Text style={styles.editBtnText}>Edit</Text>
                    </Pressable>
                  </View>

                  <Text style={styles.taskTitle}>{task.title}</Text>
                  {task.description ? (
                    <Text style={styles.taskDesc}>{task.description}</Text>
                  ) : null}

                  <View style={styles.taskFooter}>
                    <View style={{ gap: 2 }}>
                      <Text style={styles.metaText}>
                        Assignee:{" "}
                        <Text style={styles.metaBold}>{task.assignee}</Text>
                      </Text>
                      {task.dueDate ? (
                        <Text style={styles.metaText}>
                          Due: {formatShortDate(task.dueDate)}
                        </Text>
                      ) : null}
                    </View>

                    {task.status !== "Done" ? (
                      <Pressable
                        onPress={() => markDone(task)}
                        style={styles.doneBtn}
                      >
                        <Feather
                          name="check"
                          size={14}
                          color={colors.successText}
                        />
                        <Text style={styles.doneBtnText}>Mark Done</Text>
                      </Pressable>
                    ) : null}
                  </View>
                </Card>
              ))}
            </View>
          )}
        </>
      ) : (
        <View style={styles.list}>
          <Card>
            <Text style={styles.cardHeader}>Daily Standup Check-in</Text>
            <DateField
              label="Date (YYYY-MM-DD)"
              value={standupDate}
              onChangeText={setStandupDate}
            />
            <Field
              label="Completed Yesterday"
              required
              multiline
              value={yesterday}
              onChangeText={setYesterday}
              placeholder="Calls, college meetings, SSP onboarding..."
            />
            <Field
              label="Focus for Today"
              required
              multiline
              value={todayPlan}
              onChangeText={setTodayPlan}
              placeholder="Top priorities for today..."
            />
            <Field
              label="Blockers"
              value={blockers}
              onChangeText={setBlockers}
              placeholder="None"
            />
            {standupError ? (
              <Text style={styles.errMsg}>{standupError}</Text>
            ) : null}
            <PrimaryButton
              title="Submit Standup"
              icon="send"
              loading={savingStandup}
              onPress={handlePostStandup}
            />
          </Card>

          {standups.map((item) => (
            <Card key={item.standupId}>
              <View style={styles.cardTop}>
                <View style={styles.badgeRow}>
                  <Text style={styles.standupAuthor}>{item.memberName}</Text>
                  <StatusBadge label={item.role} tone="info" />
                </View>
                <Text style={styles.dateText}>
                  {formatShortDate(item.date)}
                </Text>
              </View>
              <View style={styles.standupBody}>
                <Text style={styles.standupLabel}>YESTERDAY</Text>
                <Text style={styles.standupVal}>{item.yesterday}</Text>
                <Text style={[styles.standupLabel, { marginTop: 8 }]}>
                  TODAY
                </Text>
                <Text style={styles.standupVal}>{item.today}</Text>
                {item.blockers && item.blockers.toLowerCase() !== "none" ? (
                  <View style={styles.blockerBox}>
                    <Text style={styles.blockerText}>
                      Blocker: {item.blockers}
                    </Text>
                  </View>
                ) : null}
              </View>
            </Card>
          ))}
        </View>
      )}

      <SheetModal
        visible={modalOpen}
        title={taskId ? "Edit Task" : "New Team Task"}
        onClose={() => setModalOpen(false)}
      >
        <Field
          label="Task Title"
          required
          value={title}
          onChangeText={setTitle}
          placeholder="Follow up with TPO"
        />
        <Field
          label="Description"
          multiline
          value={description}
          onChangeText={setDescription}
        />
        <Field
          label="Assignee"
          required
          value={assignee}
          onChangeText={setAssignee}
        />
        <DateField
          label="Due Date (YYYY-MM-DD)"
          value={dueDate}
          onChangeText={setDueDate}
          showQuickDates
        />

        <Text style={styles.sectionLabel}>PRIORITY</Text>
        <View style={styles.wrapChips}>
          {TASK_PRIORITIES.map((p) => (
            <FilterChip
              key={p}
              label={p}
              active={priority === p}
              onPress={() => setPriority(p)}
            />
          ))}
        </View>

        <Text style={styles.sectionLabel}>STATUS</Text>
        <View style={styles.wrapChips}>
          {TASK_STATUSES.map((s) => (
            <FilterChip
              key={s}
              label={s}
              active={status === s}
              onPress={() => setStatus(s)}
            />
          ))}
        </View>

        {taskError ? <Text style={styles.errMsg}>{taskError}</Text> : null}
        <View style={styles.modalActions}>
          <SecondaryButton
            title="Cancel"
            onPress={() => setModalOpen(false)}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            title="Save Task"
            loading={savingTask}
            onPress={handleSaveTask}
            style={{ flex: 1 }}
          />
        </View>
      </SheetModal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: 32, gap: 12 },
  segmentWrap: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: "center",
  },
  segmentBtnActive: { backgroundColor: colors.navy },
  segmentText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  segmentTextActive: { color: "#FFFFFF" },
  toolbarRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  chipRow: { gap: 6, paddingRight: 8 },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.cobalt,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  addBtnText: { fontSize: 13, fontWeight: "600", color: "#FFFFFF" },
  list: { gap: 10 },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, flex: 1 },
  editBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  editBtnText: { fontSize: 12, fontWeight: "600", color: colors.textSecondary },
  taskTitle: {
    marginTop: 8,
    fontSize: 15.5,
    fontWeight: "700",
    color: colors.navy,
  },
  taskDesc: {
    marginTop: 4,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  taskFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metaText: { fontSize: 12, color: colors.textSecondary },
  metaBold: { fontWeight: "700", color: colors.navy },
  doneBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.successBg,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  doneBtnText: { fontSize: 12, fontWeight: "600", color: colors.successText },
  cardHeader: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.navy,
    marginBottom: 12,
  },
  standupAuthor: { fontSize: 15, fontWeight: "700", color: colors.navy },
  dateText: {
    fontSize: 11,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  standupBody: { marginTop: 10 },
  standupLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: colors.textMuted,
  },
  standupVal: { marginTop: 2, fontSize: 13.5, color: colors.textPrimary, lineHeight: 19 },
  blockerBox: {
    marginTop: 8,
    backgroundColor: colors.warningBg,
    borderRadius: radius.sm,
    padding: 8,
  },
  blockerText: { fontSize: 12.5, fontWeight: "600", color: colors.warningText },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  wrapChips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  modalActions: { flexDirection: "row", gap: 10, marginTop: 8 },
  errMsg: { color: colors.dangerText, fontSize: 12, marginBottom: 8 },
});
