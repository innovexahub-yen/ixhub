import { NextRequest, NextResponse } from "next/server";
import {
  parseJsonBody,
  requireTeamSession,
  serverErrorResponse,
} from "@/lib/server/teamApiHelpers";
import { upsertTeamMember } from "@/lib/server/teamService";
import { teamMemberSchema } from "@/lib/validation/team";

export async function POST(request: NextRequest) {
  const auth = await requireTeamSession(request);
  if (!auth.ok) return auth.response;

  if (auth.session.role !== "Admin" && auth.session.role !== "Founder") {
    return NextResponse.json(
      { ok: false, error: "Only Founders or Admins can manage team members." },
      { status: 403 }
    );
  }

  const parsed = await parseJsonBody(request, teamMemberSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const member = await upsertTeamMember(parsed.data, auth.session.name);
    return NextResponse.json({ ok: true, member });
  } catch (err) {
    return serverErrorResponse(err, "Failed to save team member.");
  }
}
