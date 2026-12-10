import crypto from "node:crypto";

export type PushSoundKind = "crm" | "task" | "update";

export type PushTargetTab =
  | "crm"
  | "ssp"
  | "tasks"
  | "partners"
  | "cohort"
  | "broadcasts";

interface FirebaseServiceAccountConfig {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

const CHANNEL_MAP: Record<
  PushSoundKind,
  { channelId: string; soundFile: string }
> = {
  crm: { channelId: "ixhub_crm_v1", soundFile: "ixhub_crm.wav" },
  task: { channelId: "ixhub_task_v1", soundFile: "ixhub_task.wav" },
  update: { channelId: "ixhub_update_v1", soundFile: "ixhub_update.wav" },
};

let cachedOAuthToken: { token: string; expiresAtMs: number } | null = null;

export function getFirebaseMessagingConfig(): FirebaseServiceAccountConfig | null {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as {
        project_id?: string;
        client_email?: string;
        private_key?: string;
      };
      if (parsed.project_id && parsed.client_email && parsed.private_key) {
        return {
          projectId: parsed.project_id.trim(),
          clientEmail: parsed.client_email.trim(),
          privateKey: parsed.private_key.replace(/\\n/g, "\n").trim(),
        };
      }
    } catch {
      // Fall through to individual env vars
    }
  }

  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !rawPrivateKey) {
    return null;
  }

  return {
    projectId,
    clientEmail,
    privateKey: rawPrivateKey.replace(/\\n/g, "\n").trim(),
  };
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function createFcmAccessJwt(
  clientEmail: string,
  privateKey: string,
  nowSeconds = Math.floor(Date.now() / 1000)
): string {
  const header = { alg: "RS256", typ: "JWT" };
  const payload = {
    iss: clientEmail,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token",
    iat: nowSeconds,
    exp: nowSeconds + 3600,
  };

  const signingInput = `${base64UrlEncode(
    JSON.stringify(header)
  )}.${base64UrlEncode(JSON.stringify(payload))}`;

  const signer = crypto.createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(privateKey);

  return `${signingInput}.${base64UrlEncode(signature)}`;
}

async function fetchGoogleFcmAccessToken(
  cfg: FirebaseServiceAccountConfig
): Promise<string> {
  if (cachedOAuthToken && Date.now() < cachedOAuthToken.expiresAtMs - 60_000) {
    return cachedOAuthToken.token;
  }

  const assertion = createFcmAccessJwt(cfg.clientEmail, cfg.privateKey);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion,
      }),
      signal: controller.signal,
    });

    const data = (await res.json()) as {
      access_token?: string;
      expires_in?: number;
      error_description?: string;
    };

    if (!res.ok || !data.access_token) {
      throw new Error(
        data.error_description || "Failed to fetch Firebase OAuth2 token."
      );
    }

    cachedOAuthToken = {
      token: data.access_token,
      expiresAtMs: Date.now() + (data.expires_in ?? 3500) * 1000,
    };
    return data.access_token;
  } finally {
    clearTimeout(timer);
  }
}

export async function sendFcmWorkspacePush(params: {
  tokens: string[];
  title: string;
  body: string;
  soundKind: PushSoundKind;
  targetTab: PushTargetTab;
  refId?: string;
}): Promise<{
  sentCount: number;
  failedCount: number;
  unregisteredTokens: string[];
  skipped: boolean;
  lastError?: string;
}> {
  const cfg = getFirebaseMessagingConfig();
  const uniqueTokens = Array.from(
    new Set(params.tokens.map((t) => t.trim()).filter(Boolean))
  );

  if (!cfg || uniqueTokens.length === 0) {
    return {
      sentCount: 0,
      failedCount: 0,
      unregisteredTokens: [],
      skipped: true,
      lastError: !cfg
        ? "Firebase server env vars missing on server."
        : "No device push tokens registered yet.",
    };
  }

  let accessToken: string;
  try {
    accessToken = await fetchGoogleFcmAccessToken(cfg);
  } catch (err) {
    console.warn("[fcmPush] OAuth token error:", err);
    return {
      sentCount: 0,
      failedCount: uniqueTokens.length,
      unregisteredTokens: [],
      skipped: false,
      lastError: err instanceof Error ? err.message : "Firebase OAuth failed",
    };
  }

  const channelCfg = CHANNEL_MAP[params.soundKind];
  const endpoint = `https://fcm.googleapis.com/v1/projects/${cfg.projectId}/messages:send`;

  const results = await Promise.all(
    uniqueTokens.map(async (deviceToken) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            message: {
              token: deviceToken,
              notification: {
                title: params.title,
                body: params.body,
              },
              data: {
                targetTab: params.targetTab,
                soundKind: params.soundKind,
                refId: params.refId || "",
                channelId: channelCfg.channelId,
              },
              android: {
                priority: "HIGH",
                notification: {
                  channel_id: channelCfg.channelId,
                  sound: channelCfg.soundFile,
                  notification_priority: "PRIORITY_MAX",
                },
              },
            },
          }),
          signal: controller.signal,
        });
        if (!res.ok) {
          const errBody = await res.text().catch(() => "");
          const isUnregistered =
            res.status === 404 ||
            errBody.includes("UNREGISTERED") ||
            errBody.includes("Requested entity was not found");
          return {
            ok: false as const,
            deviceToken,
            isUnregistered,
            error: `FCM ${res.status}: ${errBody.slice(0, 140)}`,
          };
        }
        return { ok: true as const, deviceToken };
      } catch (err) {
        return {
          ok: false as const,
          deviceToken,
          isUnregistered: false,
          error: err instanceof Error ? err.message : String(err),
        };
      } finally {
        clearTimeout(timer);
      }
    })
  );

  let sentCount = 0;
  let failedCount = 0;
  let lastError: string | undefined;
  const unregisteredTokens: string[] = [];
  for (const r of results) {
    if (r.ok) {
      sentCount += 1;
    } else {
      failedCount += 1;
      lastError = r.error;
      if (r.isUnregistered) {
        unregisteredTokens.push(r.deviceToken);
      }
    }
  }

  return {
    sentCount,
    failedCount,
    unregisteredTokens,
    skipped: false,
    lastError,
  };
}
