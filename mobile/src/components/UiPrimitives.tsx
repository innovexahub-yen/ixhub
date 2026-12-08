import React from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { addDaysIso, useKeyboardHeight } from "../lib/keyboard";
import { cardShadow, colors, radius, spacing } from "../theme/tokens";

export type BadgeTone =
  | "neutral"
  | "info"
  | "teal"
  | "warning"
  | "success"
  | "danger"
  | "navy";

const TONE_MAP: Record<
  BadgeTone,
  { bg: string; border: string; text: string }
> = {
  neutral: {
    bg: colors.surfaceSubtle,
    border: colors.border,
    text: colors.textSecondary,
  },
  info: {
    bg: colors.infoBg,
    border: colors.infoBorder,
    text: colors.infoText,
  },
  teal: {
    bg: colors.tealBg,
    border: colors.tealBorder,
    text: colors.tealText,
  },
  warning: {
    bg: colors.warningBg,
    border: colors.warningBorder,
    text: colors.warningText,
  },
  success: {
    bg: colors.successBg,
    border: colors.successBorder,
    text: colors.successText,
  },
  danger: {
    bg: colors.dangerBg,
    border: colors.dangerBorder,
    text: colors.dangerText,
  },
  navy: {
    bg: colors.navy,
    border: colors.navy,
    text: "#FFFFFF",
  },
};

export function toneForStatus(value: string): BadgeTone {
  switch (value) {
    case "New":
    case "Todo":
    case "Outreach":
    case "In Training":
      return "info";
    case "Contacted":
    case "In Progress":
    case "Meeting":
    case "Shortlisted":
      return "warning";
    case "Qualified":
    case "Review":
    case "MoU":
    case "Offered":
      return "teal";
    case "Enrolled":
    case "Done":
    case "Active":
    case "Placed":
      return "success";
    case "Urgent":
    case "High":
    case "Dropped":
      return "danger";
    default:
      return "neutral";
  }
}

export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: BadgeTone;
}) {
  const palette = TONE_MAP[tone];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}
    >
      <Text style={[styles.badgeText, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: object;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function KpiTile({
  label,
  value,
  accentColor = colors.navy,
}: {
  label: string;
  value: number | string;
  accentColor?: string;
}) {
  return (
    <View style={styles.kpiTile}>
      <Text style={styles.kpiLabel}>{label}</Text>
      <Text style={[styles.kpiValue, { color: accentColor }]}>{value}</Text>
    </View>
  );
}

export function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        active && styles.chipActive,
        pressed && { opacity: 0.78 },
      ]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Field({
  label,
  required,
  error,
  ...inputProps
}: TextInputProps & {
  label: string;
  required?: boolean;
  error?: string;
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>
        {label}
        {required ? <Text style={{ color: colors.dangerText }}> *</Text> : null}
      </Text>
      <TextInput
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.cobalt}
        {...inputProps}
        style={[
          styles.input,
          inputProps.multiline && styles.inputMultiline,
          error ? styles.inputError : null,
          inputProps.style,
        ]}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function DateField({
  label,
  value,
  onChangeText,
  required,
  error,
  placeholder = "YYYY-MM-DD",
  showQuickDates = false,
}: {
  label: string;
  value: string;
  onChangeText: (val: string) => void;
  required?: boolean;
  error?: string;
  placeholder?: string;
  showQuickDates?: boolean;
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>
        {label}
        {required ? <Text style={{ color: colors.dangerText }}> *</Text> : null}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardType="numbers-and-punctuation"
        selectionColor={colors.cobalt}
        maxLength={10}
        style={[styles.input, error ? styles.inputError : null]}
      />
      {showQuickDates ? (
        <View style={styles.quickDateRow}>
          {[
            { label: "Today", days: 0 },
            { label: "+3 Days", days: 3 },
            { label: "+7 Days", days: 7 },
          ].map((preset) => (
            <Pressable
              key={preset.label}
              onPress={() => onChangeText(addDaysIso(preset.days))}
              style={styles.quickDateChip}
            >
              <Text style={styles.quickDateText}>{preset.label}</Text>
            </Pressable>
          ))}
          {value ? (
            <Pressable
              onPress={() => onChangeText("")}
              style={styles.quickDateChip}
            >
              <Text style={styles.quickDateText}>Clear</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function PrimaryButton({
  title,
  loading,
  disabled,
  icon,
  onPress,
  style,
}: {
  title: string;
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Feather.glyphMap;
  onPress: () => void;
  style?: object;
}) {
  return (
    <Pressable
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryBtn,
        (disabled || loading) && styles.btnDisabled,
        pressed && { backgroundColor: colors.cobaltPressed },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#FFFFFF" />
      ) : (
        <>
          {icon ? <Feather name={icon} size={16} color="#FFFFFF" /> : null}
          <Text style={styles.primaryBtnText}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

export function SecondaryButton({
  title,
  icon,
  onPress,
  style,
}: {
  title: string;
  icon?: keyof typeof Feather.glyphMap;
  onPress: () => void;
  style?: object;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.secondaryBtn,
        pressed && { backgroundColor: colors.surfaceSubtle },
        style,
      ]}
    >
      {icon ? (
        <Feather name={icon} size={15} color={colors.navy} />
      ) : null}
      <Text style={styles.secondaryBtnText}>{title}</Text>
    </Pressable>
  );
}

export function SheetModal({
  visible,
  title,
  subtitle,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const keyboardHeight = useKeyboardHeight();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modalSafe} edges={["top", "bottom"]}>
        <View style={styles.modalHeader}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={styles.modalTitle}>{title}</Text>
            {subtitle ? (
              <Text style={styles.modalSubtitle}>{subtitle}</Text>
            ) : null}
          </View>
          <Pressable
            onPress={onClose}
            hitSlop={10}
            style={styles.modalCloseBtn}
          >
            <Feather name="x" size={20} color={colors.navy} />
          </Pressable>
        </View>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={[
              styles.modalScroll,
              { paddingBottom: Math.max(40, keyboardHeight + 36) },
            ]}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
          >
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

export function EmptyState({
  icon,
  title,
  description,
}: {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  description: string;
}) {
  return (
    <View style={styles.emptyBox}>
      <View style={styles.emptyIconCircle}>
        <Feather name={icon} size={22} color={colors.navy} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDesc}>{description}</Text>
    </View>
  );
}

export function formatShortDate(val: string): string {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...cardShadow,
  },
  badge: {
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  kpiTile: {
    flex: 1,
    minWidth: "46%",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    ...cardShadow,
  },
  kpiLabel: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
  kpiValue: {
    marginTop: 4,
    fontSize: 22,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
  fieldGroup: {
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.textPrimary,
  },
  inputMultiline: {
    minHeight: 82,
    textAlignVertical: "top",
  },
  inputError: {
    borderColor: "#DC2626",
  },
  fieldError: {
    marginTop: 4,
    fontSize: 12,
    color: colors.dangerText,
    fontWeight: "500",
  },
  quickDateRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 6,
  },
  quickDateChip: {
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSubtle,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  quickDateText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.navy,
  },
  primaryBtn: {
    backgroundColor: colors.cobalt,
    borderRadius: radius.md,
    paddingHorizontal: 18,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  secondaryBtn: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  secondaryBtnText: {
    color: colors.navy,
    fontSize: 13,
    fontWeight: "600",
  },
  btnDisabled: {
    opacity: 0.55,
  },
  modalSafe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.navy,
  },
  modalSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  modalScroll: {
    padding: spacing.lg,
    paddingBottom: 40,
  },
  emptyBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 28,
    alignItems: "center",
  },
  emptyIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.navy,
  },
  emptyDesc: {
    marginTop: 4,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 19,
  },
});
