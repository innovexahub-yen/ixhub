import { NextRequest, NextResponse } from "next/server";
import {
  parseJsonBody,
  requireTeamSession,
  serverErrorResponse,
} from "@/lib/server/teamApiHelpers";
import { upsertPartnership } from "@/lib/server/teamService";
import { partnershipSchema } from "@/lib/validation/team";

export async function POST(request: NextRequest) {
  const auth = await requireTeamSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody(request, partnershipSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const partnership = await upsertPartnership(parsed.data, auth.session.name);
    return NextResponse.json({ ok: true, partnership });
  } catch (err) {
    return serverErrorResponse(err, "Failed to save partnership.");
  }
}
