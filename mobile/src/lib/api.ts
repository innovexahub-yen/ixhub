import * as SecureStore from "expo-secure-store";
import type {
  PartnershipRecord,
  PlacementRecord,
  SspRecord,
  StandupRecord,
  TaskRecord,
  TeamMemberRecord,
  TeamRole,
  TeamSessionInfo,
  WorkspaceData,
} from "./types";

const TOKEN_KEY = "ixhub_team_bearer_token";
const SERVER_URL_KEY = "ixhub_team_server_url";

export const DEFAULT_SERVER_URL = "https://www.ixhub.in";

export async function getStoredServerUrl(): Promise<string> {
  try {
    const val = await SecureStore.getItemAsync(SERVER_URL_KEY);
    const trimmed = val?.trim();
    if (!trimmed || trimmed === "https://ixhub.in") {
      return DEFAULT_SERVER_URL;
    }
    return trimmed;
  } catch {
    return DEFAULT_SERVER_URL;
  }
}

export async function setStoredServerUrl(url: string): Promise<void> {
  const normalized = url.trim().replace(/\/+$/, "");
  await SecureStore.setItemAsync(
    SERVER_URL_KEY,
    normalized || DEFAULT_SERVER_URL
  );
}

export async function getStoredToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function setStoredToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearStoredToken(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {
    // ignore
  }
}

async function apiRequest<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "DELETE";
    body?: Record<string, unknown>;
    serverUrl?: string;
  } = {}
): Promise<T> {
  const baseUrl = (options.serverUrl || (await getStoredServerUrl())).replace(
    /\/+$/,
    ""
  );
  const token = await getStoredToken();

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (options.body) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const json = (await res.json().catch(() => null)) as
    | (T & { ok?: boolean; error?: string })
    | null;

  if (!res.ok || !json || json.ok === false) {
    const err = new Error(
      json?.error || `Request failed (${res.status})`
    ) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  return json;
}

export async function checkAuthSession(serverUrl?: string): Promise<{
  authenticated: boolean;
  session: TeamSessionInfo | null;
  directory: Array<{ name: string; role: TeamRole }>;
  devHintAvailable: boolean;
}> {
  return apiRequest("/api/team/auth", { serverUrl });
}

export async function signInTeam(params: {
  name: string;
  role: TeamRole;
  passcode: string;
  serverUrl: string;
}): Promise<{ session: TeamSessionInfo; token: string }> {
  await setStoredServerUrl(params.serverUrl);
  const res = await apiRequest<{
    session: TeamSessionInfo;
    token: string;
  }>("/api/team/auth", {
    method: "POST",
    serverUrl: params.serverUrl,
    body: {
      name: params.name,
      role: params.role,
      passcode: params.passcode,
    },
  });
  if (res.token) {
    await setStoredToken(res.token);
  }
  return res;
}

export async function signOutTeam(): Promise<void> {
  await clearStoredToken();
}

export async function fetchWorkspace(): Promise<WorkspaceData> {
  const res = await apiRequest<{ workspace: WorkspaceData }>(
    "/api/team/workspace"
  );
  return res.workspace;
}

export async function saveCrmFollowup(payload: {
  referenceId: string;
  enquiryType: string;
  status: string;
  assignedTo: string;
  followUpDate: string;
  callNotes: string;
}): Promise<{ updatedAt: string }> {
  return apiRequest("/api/team/crm", { method: "POST", body: payload });
}

export async function submitSspOnboarding(
  payload: Record<string, unknown>
): Promise<{ referenceId: string; record: SspRecord }> {
  return apiRequest("/api/team/ssp", { method: "POST", body: payload });
}

export async function saveTeamTask(
  payload: Record<string, unknown>
): Promise<{ task: TaskRecord }> {
  return apiRequest("/api/team/tasks", {
    method: "POST",
    body: { kind: "task", ...payload },
  });
}

export async function saveDailyStandup(
  payload: Record<string, unknown>
): Promise<{ standup: StandupRecord }> {
  return apiRequest("/api/team/tasks", {
    method: "POST",
    body: { kind: "standup", ...payload },
  });
}

export async function savePartnership(
  payload: Record<string, unknown>
): Promise<{ partnership: PartnershipRecord }> {
  return apiRequest("/api/team/partnerships", {
    method: "POST",
    body: payload,
  });
}

export async function savePlacement(
  payload: Record<string, unknown>
): Promise<{ placement: PlacementRecord }> {
  return apiRequest("/api/team/placements", {
    method: "POST",
    body: payload,
  });
}

export async function saveTeamMember(
  payload: Record<string, unknown>
): Promise<{ member: TeamMemberRecord }> {
  return apiRequest("/api/team/members", {
    method: "POST",
    body: payload,
  });
}
