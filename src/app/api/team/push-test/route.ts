import { NextRequest, NextResponse } from "next/server";
import {
  requireTeamSession,
  serverErrorResponse,
} from "@/lib/server/teamApiHelpers";
import { sendDiagnosticTaskPush } from "@/lib/server/teamService";

export async function POST(request: NextRequest) {
  const auth = await requireTeamSession(request);
  if (!auth.ok) return auth.response;

  try {
    const diag = await sendDiagnosticTaskPush(auth.session.name);
    return NextResponse.json({ ok: true, ...diag });
  } catch (err) {
    return serverErrorResponse(err, "Push diagnostic failed.");
  }
}
