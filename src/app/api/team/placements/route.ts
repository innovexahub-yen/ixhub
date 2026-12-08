import { NextRequest, NextResponse } from "next/server";
import {
  parseJsonBody,
  requireTeamSession,
  serverErrorResponse,
} from "@/lib/server/teamApiHelpers";
import { upsertCohortPlacement } from "@/lib/server/teamService";
import { cohortPlacementSchema } from "@/lib/validation/team";

export async function POST(request: NextRequest) {
  const auth = await requireTeamSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody(request, cohortPlacementSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const placement = await upsertCohortPlacement(
      parsed.data,
      auth.session.name
    );
    return NextResponse.json({ ok: true, placement });
  } catch (err) {
    return serverErrorResponse(err, "Failed to save cohort placement record.");
  }
}
