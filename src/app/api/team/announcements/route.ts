import { NextRequest, NextResponse } from "next/server";
import {
  parseJsonBody,
  requireTeamSession,
  serverErrorResponse,
} from "@/lib/server/teamApiHelpers";
import { upsertTeamAnnouncement } from "@/lib/server/teamService";
import { teamAnnouncementSchema } from "@/lib/validation/team";

export async function POST(request: NextRequest) {
  const auth = await requireTeamSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody(request, teamAnnouncementSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const announcement = await upsertTeamAnnouncement(
      parsed.data,
      auth.session.name,
      auth.session.role
    );
    return NextResponse.json({ ok: true, announcement });
  } catch (err) {
    return serverErrorResponse(err, "Failed to post team announcement.");
  }
}
