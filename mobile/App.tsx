import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  checkAuthSession,
  fetchWorkspace,
  signOutTeam,
} from "./src/lib/api";
import type {
  AppTab,
  EnquiryRecord,
  PartnershipRecord,
  PlacementRecord,
  SspRecord,
  StandupRecord,
  TaskRecord,
  TeamMemberRecord,
  TeamSessionInfo,
  WorkspaceData,
} from "./src/lib/types";
import { colors, radius } from "./src/theme/tokens";
import { useKeyboardHeight } from "./src/lib/keyboard";
import { LoginScreen } from "./src/screens/LoginScreen";
import { CrmScreen } from "./src/screens/CrmScreen";
import { SspScreen, type SspPrefillDraft } from "./src/screens/SspScreen";
import { TasksScreen } from "./src/screens/TasksScreen";
import { PartnersScreen } from "./src/screens/PartnersScreen";
import { CohortScreen } from "./src/screens/CohortScreen";
import { TeamMembersModal } from "./src/components/TeamMembersModal";

const TABS: Array<{
  key: AppTab;
  label: string;
  icon: keyof typeof Feather.glyphMap;
}> = [
  { key: "crm", label: "CRM", icon: "inbox" },
  { key: "ssp", label: "SSP", icon: "user-check" },
  { key: "tasks", label: "Tasks", icon: "check-square" },
  { key: "partners", label: "Partners", icon: "briefcase" },
  { key: "cohort", label: "Cohort", icon: "award" },
];

function MainApp() {
  const keyboardHeight = useKeyboardHeight();
  const [booting, setBooting] = useState(true);
  const [session, setSession] = useState<TeamSessionInfo | null>(null);
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>("crm");
  const [sspPrefill, setSspPrefill] = useState<SspPrefillDraft | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [membersOpen, setMembersOpen] = useState(false);

  const loadWorkspace = useCallback(async () => {
    setRefreshing(true);
    setErrorMsg("");
    try {
      const data = await fetchWorkspace();
      setWorkspace(data);
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 401) {
        await signOutTeam();
        setSession(null);
        setWorkspace(null);
        return;
      }
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to load workspace."
      );
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const auth = await checkAuthSession();
        if (!active) return;
        if (auth.authenticated && auth.session) {
          setSession(auth.session);
          await loadWorkspace();
        }
      } catch {
        // Stay on login screen if offline or unauthenticated
      } finally {
        if (active) setBooting(false);
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, [loadWorkspace]);

  async function handleLogout() {
    await signOutTeam();
    setSession(null);
    setWorkspace(null);
  }

  function handleEnquiryUpdated(refId: string, patch: Partial<EnquiryRecord>) {
    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            enquiries: prev.enquiries.map((e) =>
              e.referenceId === refId ? { ...e, ...patch } : e
            ),
          }
        : prev
    );
  }

  function handleSspCreated(record: SspRecord) {
    setWorkspace((prev) =>
      prev ? { ...prev, sspRecords: [record, ...prev.sspRecords] } : prev
    );
  }

  function handleTaskSaved(task: TaskRecord) {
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

  function handleStandupSaved(standup: StandupRecord) {
    setWorkspace((prev) =>
      prev ? { ...prev, standups: [standup, ...prev.standups] } : prev
    );
  }

  function handlePartnerSaved(record: PartnershipRecord) {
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

  function handlePlacementSaved(record: PlacementRecord) {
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

  function handleMemberSaved(member: TeamMemberRecord) {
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
      <View style={styles.bootWrap}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color={colors.cobalt} />
        <Text style={styles.bootText}>Loading IXHUB Team...</Text>
      </View>
    );
  }

  if (!session) {
    return (
      <>
        <StatusBar barStyle="light-content" />
        <LoginScreen
          onAuthenticated={async (s) => {
            setSession(s);
            await loadWorkspace();
          }}
        />
      </>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <StatusBar barStyle="light-content" />

      {/* Top Executive Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.markWrap}>
            <Image
              source={require("./assets/ixhub-mark.png")}
              style={styles.markImg}
              resizeMode="contain"
            />
          </View>
          <View>
            <View style={styles.titleRow}>
              <Text style={styles.headerTitle}>IXHUB Team</Text>
              {workspace ? (
                <View style={styles.modePill}>
                  <Text style={styles.modePillText}>
                    {workspace.storageMode === "apps_script"
                      ? "Sheets Live"
                      : "Local Dev"}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.headerSub}>
              {session.name} · {session.role}
            </Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          {session.role === "Admin" || session.role === "Founder" ? (
            <Pressable
              onPress={() => setMembersOpen(true)}
              style={styles.headerBtn}
              hitSlop={6}
            >
              <Feather name="users" size={17} color="#FFFFFF" />
            </Pressable>
          ) : null}
          <Pressable
            onPress={loadWorkspace}
            style={styles.headerBtn}
            hitSlop={6}
          >
            <Feather name="refresh-cw" size={17} color="#FFFFFF" />
          </Pressable>
          <Pressable
            onPress={handleLogout}
            style={styles.headerBtn}
            hitSlop={6}
          >
            <Feather name="log-out" size={17} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>

      {errorMsg ? (
        <View style={styles.errBanner}>
          <Text style={styles.errText}>{errorMsg}</Text>
        </View>
      ) : null}

      <View style={{ flex: 1 }}>
        {!workspace ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="small" color={colors.cobalt} />
            <Text style={styles.loadingText}>Syncing workspace...</Text>
          </View>
        ) : (
          <>
            {activeTab === "crm" ? (
              <CrmScreen
                enquiries={workspace.enquiries}
                currentUserName={session.name}
                refreshing={refreshing}
                onRefresh={loadWorkspace}
                onUpdated={handleEnquiryUpdated}
                onOnboardToSsp={(draft) => {
                  setSspPrefill(draft);
                  setActiveTab("ssp");
                }}
              />
            ) : null}
            {activeTab === "ssp" ? (
              <SspScreen
                sspRecords={workspace.sspRecords}
                currentUserName={session.name}
                prefillDraft={sspPrefill}
                onPrefillConsumed={() => setSspPrefill(null)}
                refreshing={refreshing}
                onRefresh={loadWorkspace}
                onCreated={handleSspCreated}
              />
            ) : null}
            {activeTab === "tasks" ? (
              <TasksScreen
                tasks={workspace.tasks}
                standups={workspace.standups}
                currentUserName={session.name}
                refreshing={refreshing}
                onRefresh={loadWorkspace}
                onTaskSaved={handleTaskSaved}
                onStandupSaved={handleStandupSaved}
              />
            ) : null}
            {activeTab === "partners" ? (
              <PartnersScreen
                partnerships={workspace.partnerships}
                currentUserName={session.name}
                refreshing={refreshing}
                onRefresh={loadWorkspace}
                onSaved={handlePartnerSaved}
              />
            ) : null}
            {activeTab === "cohort" ? (
              <CohortScreen
                placements={workspace.placements}
                refreshing={refreshing}
                onRefresh={loadWorkspace}
                onSaved={handlePlacementSaved}
              />
            ) : null}
          </>
        )}
      </View>

      {/* Native Bottom Tab Bar (hidden while soft keyboard is open) */}
      {keyboardHeight === 0 ? (
        <View style={styles.tabBar}>
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                style={styles.tabItem}
              >
                <View
                  style={[
                    styles.tabIconWrap,
                    active && styles.tabIconWrapActive,
                  ]}
                >
                  <Feather
                    name={tab.icon}
                    size={18}
                    color={active ? colors.cobalt : colors.textMuted}
                  />
                </View>
                <Text
                  style={[styles.tabLabel, active && styles.tabLabelActive]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {(session.role === "Admin" || session.role === "Founder") && workspace ? (
        <TeamMembersModal
          visible={membersOpen}
          onClose={() => setMembersOpen(false)}
          members={workspace.members}
          onMemberSaved={handleMemberSaved}
        />
      ) : null}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.navy },
  bootWrap: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  bootText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  header: {
    backgroundColor: colors.navy,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  markWrap: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  markImg: { width: 22, height: 22 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerTitle: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
  modePill: {
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  modePillText: { fontSize: 10, fontWeight: "600", color: "#BFDBFE" },
  headerSub: {
    marginTop: 1,
    fontSize: 11.5,
    color: "rgba(226, 232, 240, 0.78)",
  },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  headerBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  errBanner: {
    backgroundColor: colors.dangerBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.dangerBorder,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  errText: { fontSize: 12, fontWeight: "600", color: colors.dangerText },
  loadingState: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loadingText: { fontSize: 13, color: colors.textSecondary },
  tabBar: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 6,
    paddingBottom: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  tabIconWrap: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  tabIconWrapActive: {
    backgroundColor: colors.surfaceTint,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textMuted,
  },
  tabLabelActive: {
    color: colors.cobalt,
    fontWeight: "700",
  },
});
