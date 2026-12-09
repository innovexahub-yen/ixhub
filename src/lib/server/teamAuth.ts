import crypto from "node:crypto";
import { TEAM_ROLES, type TeamRole } from "../validation/team.ts";

export const TEAM_SESSION_COOKIE = "ixhub_team_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24; // 24 hours

export interface ConfiguredTeamUser {
  name: string;
  role: TeamRole;
  passcode: string;
}

export interface TeamSession {
  name: string;
  role: TeamRole;
  authSource: "env_user" | "shared_passcode" | "sheet_member" | "dev_demo";
  exp: number;
}

function getSessionSecret(): string {
  const configured = process.env.TEAM_SESSION_SECRET?.trim();
  if (configured) return configured;

  if (process.env.NODE_ENV !== "production") {
    return "ixhub-local-dev-team-session-secret";
  }

  throw new Error(
    "TEAM_SESSION_SECRET must be configured independently in production for team authentication."
  );
}

export function hashPasscode(passcode: string): string {
  const clean = passcode.trim();
  if (clean.startsWith("sha256$")) return clean;
  const salt = crypto.randomBytes(16).toString("hex");
  const digest = crypto
    .createHash("sha256")
    .update(`${salt}:${clean}`, "utf8")
    .digest("hex");
  return `sha256$${salt}$${digest}`;
}

export function verifyPasscodeHash(stored: string, candidate: string): boolean {
  const saved = stored.trim();
  const input = candidate.trim();
  if (!saved || !input) return false;

  if (saved.startsWith("sha256$")) {
    const parts = saved.split("$");
    if (parts.length !== 3) return false;
    const [, salt, expectedHex] = parts;
    const actualHex = crypto
      .createHash("sha256")
      .update(`${salt}:${input}`, "utf8")
      .digest("hex");
    return safeEqualSecret(actualHex, expectedHex);
  }

  // Backwards-compatible fallback for legacy plaintext rows
  return safeEqualSecret(saved, input);
}

export function safeEqualSecret(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function parseConfiguredTeamUsers(
  rawJson = process.env.TEAM_ACCESS_USERS
): ConfiguredTeamUser[] {
  if (!rawJson || !rawJson.trim()) return [];
  try {
    const parsed = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) return [];
    const validRoles = new Set<TeamRole>(TEAM_ROLES);
    return parsed
      .filter(
        (u): u is { name: string; role?: string; passcode: string } =>
          Boolean(u) &&
          typeof u.name === "string" &&
          u.name.trim().length > 0 &&
          typeof u.passcode === "string" &&
          u.passcode.trim().length > 0
      )
      .map((u) => ({
        name: u.name.trim(),
        role: validRoles.has(u.role as TeamRole) ? (u.role as TeamRole) : "Ops",
        passcode: u.passcode.trim(),
      }));
  } catch {
    return [];
  }
}

export function getPublicTeamDirectory(): Array<{ name: string; role: TeamRole }> {
  return parseConfiguredTeamUsers().map((u) => ({
    name: u.name,
    role: u.role,
  }));
}

export function isTeamAuthConfigured(): boolean {
  const hasUsers = parseConfiguredTeamUsers().length > 0;
  const hasShared = Boolean(process.env.TEAM_PASSCODE?.trim());
  const hasAppsScript = Boolean(process.env.GOOGLE_APPS_SCRIPT_URL?.trim());
  return hasUsers || hasShared || hasAppsScript;
}

export function verifyEnvCredentials(input: {
  name: string;
  role?: TeamRole;
  passcode: string;
}): Omit<TeamSession, "exp"> | null {
  const users = parseConfiguredTeamUsers();
  const normalizedName = input.name.trim().toLowerCase();

  for (const user of users) {
    if (
      user.name.toLowerCase() === normalizedName &&
      safeEqualSecret(input.passcode.trim(), user.passcode)
    ) {
      return {
        name: user.name,
        role: user.role,
        authSource: "env_user",
      };
    }
  }

  const sharedPasscode = process.env.TEAM_PASSCODE?.trim();
  if (sharedPasscode && safeEqualSecret(input.passcode.trim(), sharedPasscode)) {
    return {
      name: input.name.trim(),
      role: input.role || "Ops",
      authSource: "shared_passcode",
    };
  }

  // Local development convenience fallback ONLY when no env passcodes are set
  if (
    process.env.NODE_ENV !== "production" &&
    users.length === 0 &&
    !sharedPasscode &&
    safeEqualSecret(input.passcode.trim(), "ixhub-dev")
  ) {
    return {
      name: input.name.trim(),
      role: input.role || "Admin",
      authSource: "dev_demo",
    };
  }

  return null;
}

export function signTeamSessionToken(
  session: Omit<TeamSession, "exp">,
  ttlSeconds = SESSION_MAX_AGE_SECONDS
): string {
  const payload: TeamSession = {
    ...session,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyTeamSessionToken(token: string | undefined): TeamSession | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".", 2);
  if (!encoded || !sig) return null;

  let expectedSig: string;
  try {
    expectedSig = crypto
      .createHmac("sha256", getSessionSecret())
      .update(encoded)
      .digest("base64url");
  } catch {
    return null;
  }

  if (!safeEqualSecret(sig, expectedSig)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as TeamSession;
    if (!decoded || typeof decoded.name !== "string" || !decoded.exp) {
      return null;
    }
    if (decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    if (decoded.authSource === "env_user") {
      const activeUsers = parseConfiguredTeamUsers();
      if (
        activeUsers.length > 0 &&
        !activeUsers.some(
          (u) => u.name.toLowerCase() === decoded.name.toLowerCase()
        )
      ) {
        return null;
      }
    }
    return decoded;
  } catch {
    return null;
  }
}

export function getTeamCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
