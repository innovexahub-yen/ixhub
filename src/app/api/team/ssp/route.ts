import { NextRequest, NextResponse } from "next/server";
import {
  parseJsonBody,
  requireTeamSession,
  serverErrorResponse,
} from "@/lib/server/teamApiHelpers";
import {
  createSspOnboarding,
  updateSspRecord,
} from "@/lib/server/teamService";
import { sspOnboardingSchema, sspUpdateSchema } from "@/lib/validation/team";

export async function POST(request: NextRequest) {
  const auth = await requireTeamSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody(request, sspOnboardingSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const result = await createSspOnboarding(parsed.data, auth.session.name);
    return NextResponse.json(
      {
        ok: true,
        ...result,
      },
      { status: 201 }
    );
  } catch (err) {
    return serverErrorResponse(err, "Failed to submit SSP onboarding.");
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireTeamSession(request);
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody(request, sspUpdateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const result = await updateSspRecord(parsed.data, auth.session.name);
    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (err) {
    return serverErrorResponse(err, "Failed to update SSP record.");
  }
}
