import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import type { ZodType } from "zod";
import {
  TEAM_SESSION_COOKIE,
  verifyTeamSessionToken,
  type TeamSession,
} from "./teamAuth.ts";

export async function getActiveTeamSession(
  request?: NextRequest
): Promise<TeamSession | null> {
  const authHeader = request?.headers.get("authorization");
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const bearerToken = authHeader.slice(7).trim();
    const verifiedBearer = verifyTeamSessionToken(bearerToken);
    if (verifiedBearer) return verifiedBearer;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(TEAM_SESSION_COOKIE)?.value;
  return verifyTeamSessionToken(token);
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "unknown";
}

export async function requireTeamSession(
  request?: NextRequest
): Promise<
  { ok: true; session: TeamSession } | { ok: false; response: NextResponse }
> {
  const session = await getActiveTeamSession(request);
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Team authentication required." },
        { status: 401 }
      ),
    };
  }
  return { ok: true, session };
}

export async function parseJsonBody<T>(
  request: NextRequest,
  schema: ZodType<T>
): Promise<
  { ok: true; data: T } | { ok: false; response: NextResponse }
> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Invalid JSON payload." },
        { status: 400 }
      ),
    };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      ),
    };
  }

  return { ok: true, data: parsed.data };
}

export function serverErrorResponse(err: unknown, fallbackMessage: string) {
  console.error("[team-api]", err);
  return NextResponse.json(
    {
      ok: false,
      error: err instanceof Error ? err.message : fallbackMessage,
    },
    { status: 502 }
  );
}
