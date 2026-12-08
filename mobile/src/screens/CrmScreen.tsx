import React, { useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { saveCrmFollowup } from "../lib/api";
import { safeOpenUrl, useKeyboardHeight } from "../lib/keyboard";
import {
  CRM_STATUSES,
  type CrmStatus,
  type EnquiryRecord,
} from "../lib/types";
import { colors, radius, spacing } from "../theme/tokens";
import {
  Card,
  DateField,
  EmptyState,
  Field,
  FilterChip,
  formatShortDate,
  KpiTile,
  PrimaryButton,
  SecondaryButton,
  SheetModal,
  StatusBadge,
  toneForStatus,
} from "../components/UiPrimitives";
import type { SspPrefillDraft } from "./SspScreen";

export function CrmScreen({
  enquiries,
  currentUserName,
  refreshing,
  onRefresh,
  onUpdated,
  onOnboardToSsp,
}: {
  enquiries: EnquiryRecord[];
  currentUserName: string;
  refreshing: boolean;
  onRefresh: () => void;
  onUpdated: (refId: string, patch: Partial<EnquiryRecord>) => void;
  onOnboardToSsp?: (draft: SspPrefillDraft) => void;
}) {
  const keyboardHeight = useKeyboardHeight();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | CrmStatus>("all");

  const [editing, setEditing] = useState<EnquiryRecord | null>(null);
  const [detail, setDetail] = useState<EnquiryRecord | null>(null);

  const [status, setStatus] = useState<CrmStatus>("New");
  const [assignedTo, setAssignedTo] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [callNotes, setCallNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const stats = useMemo(() => {
    let newCount = 0;
    let qualified = 0;
    let enrolled = 0;
    for (const item of enquiries) {
      if (item.status === "New") newCount += 1;
      if (item.status === "Qualified") qualified += 1;
      if (item.status === "Enrolled") enrolled += 1;
    }
    return { total: enquiries.length, newCount, qualified, enrolled };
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
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [enquiries, search, typeFilter, statusFilter]);

  function openEdit(item: EnquiryRecord) {
    setEditing(item);
    setStatus(item.status);
    setAssignedTo(item.assignedTo || currentUserName);
    setFollowUpDate(item.followUpDate || "");
    setCallNotes(item.callNotes || "");
    setSaveError("");
  }

  async function handleSave() {
    if (!editing) return;
    setSaving(true);
    setSaveError("");
    try {
      const res = await saveCrmFollowup({
        referenceId: editing.referenceId,
        enquiryType: editing.enquiryType,
        status,
        assignedTo,
        followUpDate,
        callNotes,
      });
      onUpdated(editing.referenceId, {
        status,
        assignedTo,
        followUpDate,
        callNotes,
        updatedBy: currentUserName,
        updatedAt: res.updatedAt || new Date().toISOString(),
      });
      setEditing(null);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Failed to save CRM update."
      );
    } finally {
      setSaving(false);
    }
  }

  function dial(phone: string) {
    safeOpenUrl(`tel:${phone.replace(/[^\d+]/g, "")}`, "phone dialer");
  }

  function openWhatsApp(phone: string) {
    const digits = phone.replace(/[^\d]/g, "");
    const normalized = digits.length === 10 ? `91${digits}` : digits;
    safeOpenUrl(`https://wa.me/${normalized}`, "WhatsApp");
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(32, keyboardHeight + 24) },
      ]}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.cobalt}
        />
      }
    >
      <View style={styles.kpiGrid}>
        <KpiTile label="Total Leads" value={stats.total} />
        <KpiTile
          label="New"
          value={stats.newCount}
          accentColor={colors.cobalt}
        />
        <KpiTile
          label="Qualified"
          value={stats.qualified}
          accentColor={colors.tealText}
        />
        <KpiTile
          label="Enrolled"
          value={stats.enrolled}
          accentColor={colors.successText}
        />
      </View>

      <Card style={styles.filterCard}>
        <View style={styles.searchBox}>
          <Feather name="search" size={16} color={colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search name, phone, college, or IXH ref..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {(
            ["all", "student", "internship", "college", "employer", "general"] as const
          ).map((t) => (
            <FilterChip
              key={t}
              label={t === "all" ? "All Types" : t.toUpperCase()}
              active={typeFilter === t}
              onPress={() => setTypeFilter(t)}
            />
          ))}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.chipRow, { marginTop: 8 }]}
        >
          {(["all", ...CRM_STATUSES] as const).map((s) => (
            <FilterChip
              key={s}
              label={s === "all" ? "All Status" : s}
              active={statusFilter === s}
              onPress={() => setStatusFilter(s)}
            />
          ))}
        </ScrollView>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon="inbox"
          title="No matching enquiries"
          description="Website leads from students, colleges, and employers appear here automatically."
        />
      ) : (
        <View style={styles.list}>
          {filtered.map((item) => (
            <Card key={item.referenceId}>
              <View style={styles.cardTop}>
                <View style={styles.badgeRow}>
                  <Text style={styles.refCode}>{item.referenceId}</Text>
                  <StatusBadge
                    label={item.enquiryType.toUpperCase()}
                    tone="navy"
                  />
                  <StatusBadge
                    label={item.status}
                    tone={toneForStatus(item.status)}
                  />
                </View>
                <Text style={styles.dateText}>
                  {formatShortDate(item.timestamp)}
                </Text>
              </View>

              <Text style={styles.leadName}>{item.primaryName}</Text>
              {item.organization ? (
                <Text style={styles.leadOrg}>{item.organization}</Text>
              ) : null}

              {item.summary ? (
                <View style={styles.summaryBox}>
                  <Text style={styles.summaryText} numberOfLines={2}>
                    {item.summary}
                  </Text>
                </View>
              ) : null}

              {item.assignedTo || item.followUpDate ? (
                <View style={styles.metaRow}>
                  {item.assignedTo ? (
                    <Text style={styles.metaText}>
                      Owner: <Text style={styles.metaBold}>{item.assignedTo}</Text>
                    </Text>
                  ) : null}
                  {item.followUpDate ? (
                    <Text style={styles.metaText}>
                      Follow-up: {formatShortDate(item.followUpDate)}
                    </Text>
                  ) : null}
                </View>
              ) : null}

              <View style={styles.actionDivider} />

              <View style={styles.actionRow}>
                <View style={styles.quickIcons}>
                  {item.phone ? (
                    <>
                      <Pressable
                        onPress={() => dial(item.phone)}
                        style={styles.iconAction}
                      >
                        <Feather name="phone" size={14} color={colors.navy} />
                        <Text style={styles.iconActionText}>Call</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => openWhatsApp(item.phone)}
                        style={[
                          styles.iconAction,
                          { backgroundColor: colors.successBg },
                        ]}
                      >
                        <Feather
                          name="message-circle"
                          size={14}
                          color={colors.successText}
                        />
                        <Text
                          style={[
                            styles.iconActionText,
                            { color: colors.successText },
                          ]}
                        >
                          WhatsApp
                        </Text>
                      </Pressable>
                    </>
                  ) : null}
                  {item.email ? (
                    <Pressable
                      onPress={() =>
                        safeOpenUrl(`mailto:${item.email}`, "email app")
                      }
                      style={styles.iconAction}
                    >
                      <Feather name="mail" size={14} color={colors.navy} />
                    </Pressable>
                  ) : null}
                </View>

                <View style={styles.rightActions}>
                  <Pressable
                    onPress={() => setDetail(item)}
                    style={styles.textBtn}
                  >
                    <Text style={styles.textBtnLabel}>Details</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => openEdit(item)}
                    style={styles.updatePillBtn}
                  >
                    <Text style={styles.updatePillText}>Update</Text>
                  </Pressable>
                </View>
              </View>
            </Card>
          ))}
        </View>
      )}

      <SheetModal
        visible={Boolean(editing)}
        title={editing ? editing.primaryName : "Update CRM"}
        subtitle={editing?.referenceId}
        onClose={() => setEditing(null)}
      >
        <Text style={styles.modalSectionLabel}>LEAD STATUS</Text>
        <View style={styles.wrapChips}>
          {CRM_STATUSES.map((s) => (
            <FilterChip
              key={s}
              label={s}
              active={status === s}
              onPress={() => setStatus(s)}
            />
          ))}
        </View>

        <Field
          label="Assigned Counselor / Owner"
          value={assignedTo}
          onChangeText={setAssignedTo}
          placeholder="Team member name"
        />

        <DateField
          label="Next Follow-up Date (YYYY-MM-DD)"
          value={followUpDate}
          onChangeText={setFollowUpDate}
          showQuickDates
        />

        <Field
          label="Call / Follow-up Notes"
          value={callNotes}
          onChangeText={setCallNotes}
          multiline
          placeholder="Summarize call outcome, batch preference, or next action..."
        />

        {saveError ? <Text style={styles.errMsg}>{saveError}</Text> : null}

        <View style={styles.modalActions}>
          <SecondaryButton
            title="Cancel"
            onPress={() => setEditing(null)}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            title="Save Update"
            loading={saving}
            onPress={handleSave}
            style={{ flex: 1 }}
          />
        </View>
      </SheetModal>

      <SheetModal
        visible={Boolean(detail)}
        title={detail?.primaryName || "Enquiry Details"}
        subtitle={detail?.referenceId}
        onClose={() => setDetail(null)}
      >
        {detail ? (
          <>
            {(detail.enquiryType === "student" ||
              detail.enquiryType === "internship") &&
            onOnboardToSsp ? (
              <PrimaryButton
                title="Prefill SSP Onboarding Form"
                icon="user-plus"
                onPress={() => {
                  const raw = detail.rawFields || {};
                  onOnboardToSsp({
                    fullName: detail.primaryName,
                    phone: detail.phone,
                    email: detail.email,
                    collegeOrSchool:
                      raw["College / Org"] || raw["College"] || detail.organization,
                    qualification: raw["Qualification"] || "",
                    sspTrack: raw["Program Interested"] || "",
                  });
                  setDetail(null);
                }}
                style={{ marginBottom: 14 }}
              />
            ) : null}
            {Object.entries(detail.rawFields)
              .filter(([k, v]) => !k.startsWith("_") && Boolean(v))
              .map(([k, v]) => (
                <View key={k} style={styles.detailRow}>
                  <Text style={styles.detailKey}>{k}</Text>
                  <Text style={styles.detailVal}>{v}</Text>
                </View>
              ))}
          </>
        ) : null}
      </SheetModal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: 32, gap: 12 },
  kpiGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  filterCard: { padding: 12 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    padding: 0,
  },
  chipRow: { gap: 6 },
  list: { gap: 10 },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  refCode: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.cobalt,
    fontVariant: ["tabular-nums"],
  },
  dateText: {
    fontSize: 11,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  leadName: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: "700",
    color: colors.navy,
  },
  leadOrg: {
    marginTop: 2,
    fontSize: 13,
    color: colors.textSecondary,
  },
  summaryBox: {
    marginTop: 10,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  summaryText: {
    fontSize: 12.5,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  metaRow: {
    marginTop: 10,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },
  metaText: { fontSize: 12, color: colors.textSecondary },
  metaBold: { fontWeight: "700", color: colors.navy },
  actionDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: 12,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  quickIcons: { flexDirection: "row", alignItems: "center", gap: 6 },
  iconAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  iconActionText: { fontSize: 12, fontWeight: "600", color: colors.navy },
  rightActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  textBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textBtnLabel: { fontSize: 12, fontWeight: "600", color: colors.textSecondary },
  updatePillBtn: {
    backgroundColor: colors.cobalt,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.sm,
  },
  updatePillText: { fontSize: 12, fontWeight: "600", color: "#FFFFFF" },
  modalSectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  wrapChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  errMsg: {
    color: colors.dangerText,
    fontSize: 12,
    fontWeight: "500",
    marginBottom: 8,
  },
  detailRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  detailKey: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  detailVal: {
    marginTop: 3,
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 20,
  },
});
