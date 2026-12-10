import { NextRequest, NextResponse } from "next/server";
import {
  parseJsonBody,
  requireTeamSession,
  serverErrorResponse,
} from "@/lib/server/teamApiHelpers";
import { upsertPushToken } from "@/lib/server/teamService";
import { pushTokenSchema } from "@/lib/validation/team";

export async function POST(request: NextRequest) {
  const auth = await requireTeamSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody(request, pushTokenSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const saved = await upsertPushToken(
      parsed.data,
      auth.session.name,
      auth.session.role
    );
    return NextResponse.json({
      ok: true,
      saved,
    });
  } catch (err) {
    return serverErrorResponse(err, "Failed to register push token.");
  }
}
