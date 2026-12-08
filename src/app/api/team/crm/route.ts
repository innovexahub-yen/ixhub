import { NextRequest, NextResponse } from "next/server";
import {
  parseJsonBody,
  requireTeamSession,
  serverErrorResponse,
} from "@/lib/server/teamApiHelpers";
import { upsertCrmFollowup } from "@/lib/server/teamService";
import { crmFollowupSchema } from "@/lib/validation/team";

export async function POST(request: NextRequest) {
  const auth = await requireTeamSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody(request, crmFollowupSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const result = await upsertCrmFollowup(parsed.data, auth.session.name);
    return NextResponse.json({
      ok: true,
      ...result,
      updatedBy: auth.session.name,
    });
  } catch (err) {
    return serverErrorResponse(err, "Failed to save CRM follow-up.");
  }
}
