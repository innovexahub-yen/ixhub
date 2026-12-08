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
import { savePlacement } from "../lib/api";
import {
  PLACEMENT_OUTCOMES,
  SSP_PROGRAMS,
  type PlacementOutcome,
  type PlacementRecord,
} from "../lib/types";
import { colors, radius, spacing } from "../theme/tokens";
import {
  Card,
  EmptyState,
  Field,
  FilterChip,
  PrimaryButton,
  SecondaryButton,
  SheetModal,
  StatusBadge,
  toneForStatus,
} from "../components/UiPrimitives";

export function CohortScreen({
  placements,
  refreshing,
  onRefresh,
  onSaved,
}: {
  placements: PlacementRecord[];
  refreshing: boolean;
  onRefresh: () => void;
  onSaved: (record: PlacementRecord) => void;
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
  const [sspTrack, setSspTrack] = useState<string>(SSP_PROGRAMS[2]);
  const [attendancePct, setAttendancePct] = useState("90");
  const [progressPct, setProgressPct] = useState("40");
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
    setSspTrack(SSP_PROGRAMS[2]);
    setAttendancePct("95");
    setProgressPct("25");
    setResumeReady("No");
    setInterviewCompany("");
    setOutcome("In Training");
    setNotes("");
    setError("");
    setModalOpen(true);
  }

  function openEdit(item: PlacementRecord) {
    setRecordId(item.recordId);
    setStudentName(item.studentName);
    setPhone(item.phone);
    setEmail(item.email);
    setCohortBatch(item.cohortBatch);
    setSspTrack(item.sspTrack);
    setAttendancePct(String(item.attendancePct));
    setProgressPct(String(item.progressPct));
    setResumeReady(item.resumeReady);
    setInterviewCompany(item.interviewCompany);
    setOutcome(item.outcome);
    setNotes(item.notes);
    setError("");
    setModalOpen(true);
  }

  function clampPct(raw: string): number {
    const n = Number(raw);
    if (!Number.isFinite(n)) return 0;
    return Math.min(100, Math.max(0, Math.round(n)));
  }

  function stepPct(
    setter: React.Dispatch<React.SetStateAction<string>>,
    current: string,
    delta: number
  ) {
    setter(String(Math.min(100, Math.max(0, clampPct(current) + delta))));
  }

  async function handleSave() {
    if (studentName.trim().length < 2) {
      setError("Student name is required.");
      return;
    }
    if (!/^[+\d\s\-()]{7,24}$/.test(phone.trim())) {
      setError("Enter a valid phone number.");
      return;
    }
    if (cohortBatch.trim().length < 2) {
      setError("Cohort / batch name is required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await savePlacement({
        recordId,
        studentName,
        phone,
        email,
        cohortBatch,
        sspTrack,
        attendancePct: clampPct(attendancePct),
        progressPct: clampPct(progressPct),
        resumeReady,
        interviewCompany,
        outcome,
        notes,
      });
      onSaved(res.placement);
      setModalOpen(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save cohort record."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.cobalt}
        />
      }
    >
      <View style={styles.toolbar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {(["all", ...PLACEMENT_OUTCOMES] as const).map((o) => (
            <FilterChip
              key={o}
              label={o === "all" ? "All Students" : o}
              active={outcomeFilter === o}
              onPress={() => setOutcomeFilter(o)}
            />
          ))}
        </ScrollView>
        <Pressable onPress={openCreate} style={styles.addBtn}>
          <Feather name="plus" size={16} color="#FFFFFF" />
          <Text style={styles.addBtnText}>Student</Text>
        </Pressable>
      </View>

      {filtered.length === 0 ? (
        <EmptyState
          icon="award"
          title="No cohort records yet"
          description="Track student attendance, module completion, resume readiness, and placement drives."
        />
      ) : (
        <View style={styles.list}>
          {filtered.map((item) => (
            <Card key={item.recordId}>
              <View style={styles.cardTop}>
                <View style={styles.badgeRow}>
                  <StatusBadge
                    label={item.outcome}
                    tone={toneForStatus(item.outcome)}
                  />
                  <StatusBadge label={item.cohortBatch} tone="navy" />
                  {item.resumeReady === "Yes" ? (
                    <StatusBadge label="Resume Ready" tone="success" />
                  ) : null}
                </View>
                <Pressable
                  onPress={() => openEdit(item)}
                  style={styles.editBtn}
                >
                  <Text style={styles.editBtnText}>Update</Text>
                </Pressable>
              </View>

              <Text style={styles.studentName}>{item.studentName}</Text>
              <Text style={styles.trackText}>{item.sspTrack}</Text>

              <View style={styles.barsRow}>
                <View style={styles.barBlock}>
                  <View style={styles.barHeader}>
                    <Text style={styles.barLabel}>Attendance</Text>
                    <Text style={styles.barVal}>{item.attendancePct}%</Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${Math.min(100, Math.max(0, item.attendancePct))}%`,
                          backgroundColor: colors.cobalt,
                        },
                      ]}
                    />
                  </View>
                </View>

                <View style={styles.barBlock}>
                  <View style={styles.barHeader}>
                    <Text style={styles.barLabel}>Progress</Text>
                    <Text style={styles.barVal}>{item.progressPct}%</Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${Math.min(100, Math.max(0, item.progressPct))}%`,
                          backgroundColor: colors.tealText,
                        },
                      ]}
                    />
                  </View>
                </View>
              </View>

              {item.interviewCompany || item.notes ? (
                <View style={styles.footer}>
                  {item.interviewCompany ? (
                    <Text style={styles.companyText}>
                      Company: {item.interviewCompany}
                    </Text>
                  ) : null}
                  {item.notes ? (
                    <Text style={styles.notesText}>{item.notes}</Text>
                  ) : null}
                </View>
              ) : null}
            </Card>
          ))}
        </View>
      )}

      <SheetModal
        visible={modalOpen}
        title={recordId ? "Update Student Progress" : "Add Cohort Student"}
        onClose={() => setModalOpen(false)}
      >
        <Field
          label="Student Name"
          required
          value={studentName}
          onChangeText={setStudentName}
        />
        <Field
          label="Phone"
          required
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />
        <Field
          label="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <Field
          label="Cohort / Batch"
          required
          value={cohortBatch}
          onChangeText={setCohortBatch}
        />

        <Text style={styles.sectionLabel}>SSP TRACK</Text>
        <View style={styles.wrapChips}>
          {SSP_PROGRAMS.map((prog) => (
            <FilterChip
              key={prog}
              label={prog}
              active={sspTrack === prog}
              onPress={() => setSspTrack(prog)}
            />
          ))}
        </View>

        <View style={styles.twoCol}>
          <View style={{ flex: 1 }}>
            <Field
              label="Attendance % (0–100)"
              keyboardType="numeric"
              value={attendancePct}
              onChangeText={setAttendancePct}
            />
            <View style={styles.stepperRow}>
              <Pressable
                onPress={() => stepPct(setAttendancePct, attendancePct, -5)}
                style={styles.stepChip}
              >
                <Text style={styles.stepChipText}>-5%</Text>
              </Pressable>
              <Pressable
                onPress={() => stepPct(setAttendancePct, attendancePct, 5)}
                style={styles.stepChip}
              >
                <Text style={styles.stepChipText}>+5%</Text>
              </Pressable>
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <Field
              label="Progress % (0–100)"
              keyboardType="numeric"
              value={progressPct}
              onChangeText={setProgressPct}
            />
            <View style={styles.stepperRow}>
              <Pressable
                onPress={() => stepPct(setProgressPct, progressPct, -5)}
                style={styles.stepChip}
              >
                <Text style={styles.stepChipText}>-5%</Text>
              </Pressable>
              <Pressable
                onPress={() => stepPct(setProgressPct, progressPct, 5)}
                style={styles.stepChip}
              >
                <Text style={styles.stepChipText}>+5%</Text>
              </Pressable>
            </View>
          </View>
        </View>

        <Text style={styles.sectionLabel}>RESUME READY</Text>
        <View style={styles.wrapChips}>
          {(["No", "Yes"] as const).map((val) => (
            <FilterChip
              key={val}
              label={val}
              active={resumeReady === val}
              onPress={() => setResumeReady(val)}
            />
          ))}
        </View>

        <Text style={styles.sectionLabel}>PLACEMENT OUTCOME</Text>
        <View style={styles.wrapChips}>
          {PLACEMENT_OUTCOMES.map((o) => (
            <FilterChip
              key={o}
              label={o}
              active={outcome === o}
              onPress={() => setOutcome(o)}
            />
          ))}
        </View>

        <Field
          label="Interview / Placed Company"
          value={interviewCompany}
          onChangeText={setInterviewCompany}
        />
        <Field
          label="Mentor Notes"
          multiline
          value={notes}
          onChangeText={setNotes}
        />

        {error ? <Text style={styles.errMsg}>{error}</Text> : null}

        <View style={styles.modalActions}>
          <SecondaryButton
            title="Cancel"
            onPress={() => setModalOpen(false)}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            title="Save Record"
            loading={saving}
            onPress={handleSave}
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
  toolbar: {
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
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  addBtnText: { fontSize: 13, fontWeight: "600", color: "#FFFFFF" },
  list: { gap: 10 },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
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
  studentName: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: "700",
    color: colors.navy,
  },
  trackText: { marginTop: 2, fontSize: 13, color: colors.textSecondary },
  barsRow: { flexDirection: "row", gap: 14, marginTop: 12 },
  barBlock: { flex: 1 },
  barHeader: { flexDirection: "row", justifyContent: "space-between" },
  barLabel: { fontSize: 11, fontWeight: "600", color: colors.textMuted },
  barVal: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.navy,
    fontVariant: ["tabular-nums"],
  },
  barTrack: {
    marginTop: 5,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.divider,
    overflow: "hidden",
  },
  barFill: { height: "100%", borderRadius: 3 },
  footer: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    gap: 3,
  },
  companyText: { fontSize: 12.5, fontWeight: "700", color: colors.navy },
  notesText: { fontSize: 12, color: colors.textSecondary },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  wrapChips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  twoCol: { flexDirection: "row", gap: 10, marginBottom: 10 },
  stepperRow: { flexDirection: "row", gap: 6, marginTop: -8, marginBottom: 6 },
  stepChip: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 5,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSubtle,
  },
  stepChipText: { fontSize: 11.5, fontWeight: "700", color: colors.navy },
  modalActions: { flexDirection: "row", gap: 10, marginTop: 8 },
  errMsg: { color: colors.dangerText, fontSize: 12, marginBottom: 8 },
});
