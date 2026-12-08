import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { saveTeamMember } from "../lib/api";
import {
  TEAM_ROLES,
  type TeamMemberRecord,
  type TeamRole,
} from "../lib/types";
import { colors, radius } from "../theme/tokens";
import {
  Field,
  FilterChip,
  PrimaryButton,
  SheetModal,
  StatusBadge,
} from "./UiPrimitives";

export function TeamMembersModal({
  visible,
  onClose,
  members,
  onMemberSaved,
}: {
  visible: boolean;
  onClose: () => void;
  members: TeamMemberRecord[];
  onMemberSaved: (member: TeamMemberRecord) => void;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState<TeamRole>("Counselor");
  const [passcode, setPasscode] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSave() {
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await saveTeamMember({
        name,
        role,
        passcode,
        active: true,
      });
      onMemberSaved(res.member);
      setName("");
      setPasscode("");
      setSuccess(`Saved ${res.member.name} (${res.member.role}) to Sheet.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save team member."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <SheetModal
      visible={visible}
      title="Team Members & Access"
      subtitle="Manage staff entries in Google Sheet 'Team Members'"
      onClose={onClose}
    >
      {members.length > 0 ? (
        <View style={styles.listCard}>
          {members.map((m) => (
            <View key={m.memberId} style={styles.row}>
              <View>
                <Text style={styles.name}>{m.name}</Text>
                <Text style={styles.role}>{m.role}</Text>
              </View>
              <StatusBadge
                label={m.active ? "Active" : "Inactive"}
                tone={m.active ? "success" : "neutral"}
              />
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.formCard}>
        <Text style={styles.formTitle}>Add Staff Member</Text>
        <Field
          label="Username / Name"
          required
          value={name}
          onChangeText={setName}
          autoCapitalize="none"
          placeholder="staff@ixhub.in"
        />
        <Text style={styles.sectionLabel}>ROLE</Text>
        <View style={styles.wrapChips}>
          {TEAM_ROLES.map((r) => (
            <FilterChip
              key={r}
              label={r}
              active={role === r}
              onPress={() => setRole(r)}
            />
          ))}
        </View>
        <Field
          label="Passcode"
          required
          value={passcode}
          onChangeText={setPasscode}
          autoCapitalize="none"
          placeholder="Minimum 4 characters"
        />
        {error ? <Text style={styles.errMsg}>{error}</Text> : null}
        {success ? <Text style={styles.okMsg}>{success}</Text> : null}
        <PrimaryButton
          title="Add Member"
          icon="user-plus"
          loading={saving}
          onPress={handleSave}
        />
      </View>
    </SheetModal>
  );
}

const styles = StyleSheet.create({
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  name: { fontSize: 14, fontWeight: "700", color: colors.navy },
  role: { fontSize: 12, color: colors.textSecondary, marginTop: 1 },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  formTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.navy,
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  wrapChips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  errMsg: { color: colors.dangerText, fontSize: 12, marginBottom: 8 },
  okMsg: { color: colors.successText, fontSize: 12, marginBottom: 8 },
});
