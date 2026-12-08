import { NextRequest, NextResponse } from "next/server";
import {
  requireTeamSession,
  serverErrorResponse,
} from "@/lib/server/teamApiHelpers";
import { fetchTeamWorkspace } from "@/lib/server/teamService";

export async function GET(request: NextRequest) {
  const auth = await requireTeamSession(request);
  if (!auth.ok) return auth.response;

  try {
    const workspace = await fetchTeamWorkspace();
    return NextResponse.json({
      ok: true,
      session: {
        name: auth.session.name,
        role: auth.session.role,
      },
      workspace,
    });
  } catch (err) {
    return serverErrorResponse(err, "Failed to load team workspace.");
  }
}
