import React, { useEffect, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  checkAuthSession,
  DEFAULT_SERVER_URL,
  getStoredServerUrl,
  signInTeam,
} from "../lib/api";
import { TEAM_ROLES, type TeamRole, type TeamSessionInfo } from "../lib/types";
import { colors, radius, spacing } from "../theme/tokens";
import { useKeyboardHeight } from "../lib/keyboard";
import { Field, PrimaryButton } from "../components/UiPrimitives";

export function LoginScreen({
  onAuthenticated,
}: {
  onAuthenticated: (session: TeamSessionInfo) => void;
}) {
  const keyboardHeight = useKeyboardHeight();
  const [serverUrl, setServerUrl] = useState(DEFAULT_SERVER_URL);
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [directory, setDirectory] = useState<
    Array<{ name: string; role: TeamRole }>
  >([]);
  const [name, setName] = useState("");
  const [role, setRole] = useState<TeamRole>("Admin");
  const [passcode, setPasscode] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadDirectory() {
      const storedUrl = await getStoredServerUrl();
      if (!active) return;
      setServerUrl(storedUrl);
      try {
        const res = await checkAuthSession(storedUrl);
        if (!active) return;
        setDirectory(res.directory || []);
        if (res.directory?.length) {
          setName(res.directory[0].name);
          setRole(res.directory[0].role);
        }
      } catch {
        // Server might not be reachable yet until user configures endpoint
      }
    }
    loadDirectory();
    return () => {
      active = false;
    };
  }, []);

  async function handleSignIn() {
    setError("");
    if (!name.trim()) {
      setError("Enter your username or team member name.");
      return;
    }
    if (!passcode.trim()) {
      setError("Enter your team passcode.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await signInTeam({
        name: name.trim(),
        role,
        passcode: passcode.trim(),
        serverUrl: serverUrl.trim() || DEFAULT_SERVER_URL,
      });
      onAuthenticated(res.session);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Check server URL and credentials."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: Math.max(spacing.xxl, keyboardHeight + 28) },
          ]}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          <View style={styles.brandHeader}>
            <View style={styles.logoFrame}>
              <Image
                source={require("../../assets/ixhub-mark.png")}
                style={styles.logoImg}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.kicker}>INNOVEXA HUB · INTERNAL</Text>
            <Text style={styles.title}>IXHUB Team Workspace</Text>
            <Text style={styles.subtitle}>
              Enquiry CRM, SSP Onboarding, Operations & Placements
            </Text>
          </View>

          <View style={styles.card}>
            {directory.length > 0 ? (
              <View style={styles.dirSection}>
                <Text style={styles.sectionLabel}>REGISTERED TEAM</Text>
                <View style={styles.dirWrap}>
                  {directory.map((m) => {
                    const selected =
                      m.name.toLowerCase() === name.trim().toLowerCase();
                    return (
                      <Pressable
                        key={m.name}
                        onPress={() => {
                          setName(m.name);
                          setRole(m.role);
                        }}
                        style={[
                          styles.dirPill,
                          selected && styles.dirPillActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dirPillText,
                            selected && styles.dirPillTextActive,
                          ]}
                        >
                          {m.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            <Field
              label="Username"
              required
              value={name}
              onChangeText={setName}
              placeholder="jaiakash@ixhub.in"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
            />

            <View style={styles.roleGroup}>
              <Text style={styles.sectionLabel}>WORKSPACE ROLE</Text>
              <View style={styles.roleRow}>
                {TEAM_ROLES.map((r) => {
                  const active = role === r;
                  return (
                    <Pressable
                      key={r}
                      onPress={() => setRole(r)}
                      style={[
                        styles.roleSegment,
                        active && styles.roleSegmentActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.roleSegmentText,
                          active && styles.roleSegmentTextActive,
                        ]}
                      >
                        {r}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.passGroup}>
              <Text style={styles.sectionLabel}>
                PASSCODE <Text style={{ color: colors.dangerText }}>*</Text>
              </Text>
              <View style={styles.passInputWrap}>
                <TextInput
                  value={passcode}
                  onChangeText={setPasscode}
                  placeholder="Enter passcode"
                  placeholderTextColor={colors.textMuted}
                  selectionColor={colors.cobalt}
                  secureTextEntry={!showPass}
                  autoCapitalize="none"
                  style={styles.passInput}
                />
                <Pressable
                  onPress={() => setShowPass((p) => !p)}
                  hitSlop={10}
                  style={styles.eyeBtn}
                >
                  <Feather
                    name={showPass ? "eye-off" : "eye"}
                    size={18}
                    color={colors.textMuted}
                  />
                </Pressable>
              </View>
            </View>

            <Pressable
              onPress={() => setShowServerConfig((p) => !p)}
              style={styles.serverToggle}
            >
              <Feather name="server" size={14} color={colors.textSecondary} />
              <Text style={styles.serverToggleText}>
                Endpoint: {serverUrl}
              </Text>
              <Feather
                name={showServerConfig ? "chevron-up" : "chevron-down"}
                size={14}
                color={colors.textMuted}
              />
            </Pressable>

            {showServerConfig ? (
              <View style={styles.serverBox}>
                <Field
                  label="API Server URL"
                  value={serverUrl}
                  onChangeText={setServerUrl}
                  placeholder="https://www.ixhub.in"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                />
                <View style={styles.presetRow}>
                  <Pressable
                    onPress={() => setServerUrl("https://www.ixhub.in")}
                    style={styles.presetBtn}
                  >
                    <Text style={styles.presetText}>Production</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setServerUrl("http://10.0.2.2:3000")}
                    style={styles.presetBtn}
                  >
                    <Text style={styles.presetText}>Emulator (:3000)</Text>
                  </Pressable>
                </View>
              </View>
            ) : null}

            {error ? (
              <View style={styles.errorBox}>
                <Feather
                  name="alert-circle"
                  size={15}
                  color={colors.dangerText}
                />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <PrimaryButton
              title="Sign In"
              icon="lock"
              loading={submitting}
              onPress={handleSignIn}
              style={{ marginTop: 8 }}
            />
          </View>

          <Text style={styles.footerNote}>
            IXHUB Career Education Private Limited · Secure Token Session
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.navyDeep,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  brandHeader: {
    alignItems: "center",
    marginBottom: 24,
  },
  logoFrame: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  logoImg: {
    width: 34,
    height: 34,
  },
  kicker: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.6,
    color: "#93C5FD",
  },
  title: {
    marginTop: 4,
    fontSize: 23,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.4,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    color: "rgba(226, 232, 240, 0.78)",
    textAlign: "center",
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 22,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  dirSection: {
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  dirWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  dirPill: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceSubtle,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dirPillActive: {
    borderColor: colors.cobalt,
    backgroundColor: colors.infoBg,
  },
  dirPillText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  dirPillTextActive: {
    color: colors.cobalt,
  },
  roleGroup: {
    marginBottom: 14,
  },
  roleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  roleSegment: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSubtle,
    alignItems: "center",
  },
  roleSegmentActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  roleSegmentText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  roleSegmentTextActive: {
    color: "#FFFFFF",
  },
  passGroup: {
    marginBottom: 12,
  },
  passInputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  passInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.textPrimary,
  },
  eyeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  serverToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    marginBottom: 6,
  },
  serverToggleText: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
  },
  serverBox: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    marginBottom: 12,
  },
  presetRow: {
    flexDirection: "row",
    gap: 8,
  },
  presetBtn: {
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  presetText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.navy,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.dangerBg,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "500",
    color: colors.dangerText,
  },
  footerNote: {
    marginTop: 18,
    textAlign: "center",
    fontSize: 11,
    color: "rgba(226, 232, 240, 0.55)",
  },
});
