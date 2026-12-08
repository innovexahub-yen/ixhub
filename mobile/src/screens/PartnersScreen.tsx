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
import { savePartnership } from "../lib/api";
import { safeOpenUrl } from "../lib/keyboard";
import {
  PARTNER_CATEGORIES,
  PARTNER_STAGES,
  type PartnerCategory,
  type PartnershipRecord,
  type PartnerStage,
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

export function PartnersScreen({
  partnerships,
  currentUserName,
  refreshing,
  onRefresh,
  onSaved,
}: {
  partnerships: PartnershipRecord[];
  currentUserName: string;
  refreshing: boolean;
  onRefresh: () => void;
  onSaved: (record: PartnershipRecord) => void;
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

  function openEdit(item: PartnershipRecord) {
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

  async function handleSave() {
    if (organizationName.trim().length < 2) {
      setError("Organization or college name is required.");
      return;
    }
    if (location.trim().length < 2) {
      setError("Location is required.");
      return;
    }
    if (contactPerson.trim().length < 2) {
      setError("Contact person is required.");
      return;
    }
    if (!/^[+\d\s\-()]{7,24}$/.test(phone.trim())) {
      setError("Enter a valid phone number.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await savePartnership({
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
      });
      onSaved(res.partnership);
      setModalOpen(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save partnership."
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
      <Card style={styles.filterCard}>
        <View style={styles.topToolbar}>
          <View style={styles.catRow}>
            {(["all", ...PARTNER_CATEGORIES] as const).map((c) => (
              <FilterChip
                key={c}
                label={c === "all" ? "All" : `${c}s`}
                active={catFilter === c}
                onPress={() => setCatFilter(c)}
              />
            ))}
          </View>
          <Pressable onPress={openCreate} style={styles.addBtn}>
            <Feather name="plus" size={16} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Partner</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.chipRow, { marginTop: 10 }]}
        >
          {(["all", ...PARTNER_STAGES] as const).map((s) => (
            <FilterChip
              key={s}
              label={s === "all" ? "All Stages" : s}
              active={stageFilter === s}
              onPress={() => setStageFilter(s)}
            />
          ))}
        </ScrollView>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon="briefcase"
          title="No partnership records"
          description="Track College MoUs, campus workshops, and Employer hiring drives."
        />
      ) : (
        <View style={styles.list}>
          {filtered.map((item) => (
            <Card key={item.partnerId}>
              <View style={styles.cardTop}>
                <View style={styles.badgeRow}>
                  <StatusBadge label={item.category} tone="navy" />
                  <StatusBadge
                    label={item.stage}
                    tone={toneForStatus(item.stage)}
                  />
                </View>
                <Pressable
                  onPress={() => openEdit(item)}
                  style={styles.editBtn}
                >
                  <Text style={styles.editBtnText}>Edit</Text>
                </Pressable>
              </View>

              <Text style={styles.orgName}>{item.organizationName}</Text>
              <Text style={styles.orgSub}>
                {item.contactPerson} · {item.location}
              </Text>

              {item.notes ? (
                <Text style={styles.notes}>{item.notes}</Text>
              ) : null}

              <View style={styles.footer}>
                <View>
                  <Text style={styles.metaText}>
                    Drives/Roles:{" "}
                    <Text style={styles.metaBold}>
                      {item.drivesOrRolesCount || "0"}
                    </Text>
                  </Text>
                  {item.nextActionDate ? (
                    <Text style={styles.metaText}>
                      Next: {formatShortDate(item.nextActionDate)}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.quickActions}>
                  <Pressable
                    onPress={() =>
                      safeOpenUrl(
                        `tel:${item.phone.replace(/[^\d+]/g, "")}`,
                        "phone dialer"
                      )
                    }
                    style={styles.iconBtn}
                  >
                    <Feather name="phone" size={14} color={colors.navy} />
                    <Text style={styles.iconBtnText}>Call</Text>
                  </Pressable>
                  {item.email ? (
                    <Pressable
                      onPress={() =>
                        safeOpenUrl(`mailto:${item.email}`, "email app")
                      }
                      style={styles.iconBtn}
                    >
                      <Feather name="mail" size={14} color={colors.navy} />
                    </Pressable>
                  ) : null}
                </View>
              </View>
            </Card>
          ))}
        </View>
      )}

      <SheetModal
        visible={modalOpen}
        title={partnerId ? "Update Partnership" : "New Partnership"}
        onClose={() => setModalOpen(false)}
      >
        <Text style={styles.sectionLabel}>CATEGORY</Text>
        <View style={styles.wrapChips}>
          {PARTNER_CATEGORIES.map((c) => (
            <FilterChip
              key={c}
              label={c}
              active={category === c}
              onPress={() => setCategory(c)}
            />
          ))}
        </View>

        <Text style={styles.sectionLabel}>PIPELINE STAGE</Text>
        <View style={styles.wrapChips}>
          {PARTNER_STAGES.map((s) => (
            <FilterChip
              key={s}
              label={s}
              active={stage === s}
              onPress={() => setStage(s)}
            />
          ))}
        </View>

        <Field
          label="Organization / College Name"
          required
          value={organizationName}
          onChangeText={setOrganizationName}
        />
        <Field
          label="Location"
          required
          value={location}
          onChangeText={setLocation}
          placeholder="Hosur, Tamil Nadu"
        />
        <Field
          label="Contact Person"
          required
          value={contactPerson}
          onChangeText={setContactPerson}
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
        <DateField
          label="Next Action Date (YYYY-MM-DD)"
          value={nextActionDate}
          onChangeText={setNextActionDate}
          showQuickDates
        />
        <Field
          label="Drives / Roles Count"
          keyboardType="numeric"
          value={drivesOrRolesCount}
          onChangeText={setDrivesOrRolesCount}
        />
        <Field label="Owner" value={owner} onChangeText={setOwner} />
        <Field
          label="MoU / Drive Notes"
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
            title="Save Partner"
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
  filterCard: { padding: 12 },
  topToolbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  catRow: { flexDirection: "row", gap: 6 },
  chipRow: { gap: 6 },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.cobalt,
    borderRadius: radius.md,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  addBtnText: { fontSize: 13, fontWeight: "600", color: "#FFFFFF" },
  list: { gap: 10 },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badgeRow: { flexDirection: "row", gap: 6 },
  editBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  editBtnText: { fontSize: 12, fontWeight: "600", color: colors.textSecondary },
  orgName: { marginTop: 8, fontSize: 16, fontWeight: "700", color: colors.navy },
  orgSub: { marginTop: 2, fontSize: 13, color: colors.textSecondary },
  notes: {
    marginTop: 10,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.sm,
    padding: 10,
    fontSize: 12.5,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  footer: {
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
  quickActions: { flexDirection: "row", gap: 6 },
  iconBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  iconBtnText: { fontSize: 12, fontWeight: "600", color: colors.navy },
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
