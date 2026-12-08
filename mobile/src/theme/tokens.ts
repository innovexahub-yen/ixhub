import { Platform } from "react-native";

export const colors = {
  bg: "#F4F6FA",
  surface: "#FFFFFF",
  surfaceSubtle: "#F8FAFC",
  surfaceTint: "#EEF2FF",
  navy: "#192952",
  navyDeep: "#101B38",
  cobalt: "#2949E8",
  cobaltPressed: "#1E3AC4",
  textPrimary: "#111827",
  textSecondary: "#475569",
  textMuted: "#64748B",
  border: "#E4E9F2",
  borderStrong: "#CBD5E1",
  divider: "#F1F5F9",
  successBg: "#ECFDF5",
  successBorder: "#A7F3D0",
  successText: "#065F46",
  warningBg: "#FFFBEB",
  warningBorder: "#FDE68A",
  warningText: "#92400E",
  dangerBg: "#FEF2F2",
  dangerBorder: "#FECACA",
  dangerText: "#991B1B",
  infoBg: "#EEF2FF",
  infoBorder: "#C7D2FE",
  infoText: "#1E40AF",
  tealBg: "#F0FDFA",
  tealBorder: "#99F6E4",
  tealText: "#115E59",
} as const;

export const radius = {
  xs: 6,
  sm: 10,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const cardShadow = Platform.select({
  ios: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
  },
  android: {
    elevation: 1,
  },
  default: {},
});
