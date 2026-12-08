import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/server/rateLimit";
import {
  getPublicTeamDirectory,
  getTeamCookieOptions,
  isTeamAuthConfigured,
  signTeamSessionToken,
  TEAM_SESSION_COOKIE,
  verifyEnvCredentials,
} from "@/lib/server/teamAuth";
import { verifySheetTeamMember } from "@/lib/server/teamService";
import {
  getActiveTeamSession,
  getClientIp,
  parseJsonBody,
} from "@/lib/server/teamApiHelpers";
import { teamLoginSchema } from "@/lib/validation/team";

export async function GET(request: NextRequest) {
  const session = await getActiveTeamSession(request);
  return NextResponse.json({
    ok: true,
    authenticated: Boolean(session),
    session: session
      ? {
          name: session.name,
          role: session.role,
          authSource: session.authSource,
        }
      : null,
    directory: getPublicTeamDirectory(),
    authConfigured: isTeamAuthConfigured(),
    devHintAvailable:
      process.env.NODE_ENV !== "production" &&
      !process.env.TEAM_ACCESS_USERS?.trim() &&
      !process.env.TEAM_PASSCODE?.trim(),
  });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`team-auth:${ip}`, 15, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many sign-in attempts. Please wait a few minutes.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  const parsed = await parseJsonBody(request, teamLoginSchema);
  if (!parsed.ok) return parsed.response;

  const { name, role, passcode } = parsed.data;

  let verified = verifyEnvCredentials({ name, role, passcode });
  if (!verified) {
    const sheetMember = await verifySheetTeamMember({ name, passcode });
    if (sheetMember) {
      verified = {
        name: sheetMember.name,
        role: sheetMember.role,
        authSource: "sheet_member",
      };
    }
  }

  if (!verified) {
    return NextResponse.json(
      { ok: false, error: "Invalid team member name or passcode." },
      { status: 401 }
    );
  }

  const token = signTeamSessionToken(verified);
  const response = NextResponse.json({
    ok: true,
    token,
    session: {
      name: verified.name,
      role: verified.role,
      authSource: verified.authSource,
    },
  });
  response.cookies.set(TEAM_SESSION_COOKIE, token, getTeamCookieOptions());
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(TEAM_SESSION_COOKIE, "", {
    ...getTeamCookieOptions(),
    maxAge: 0,
  });
  return response;
}
