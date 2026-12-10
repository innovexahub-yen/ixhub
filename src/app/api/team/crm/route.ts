import { NextRequest, NextResponse } from "next/server";
import {
  requireTeamSession,
  serverErrorResponse,
} from "@/lib/server/teamApiHelpers";
import {
  createWalkinCrmEnquiry,
  upsertCrmFollowup,
} from "@/lib/server/teamService";
import { crmFollowupSchema, crmWalkinSchema } from "@/lib/validation/team";

export async function POST(request: NextRequest) {
  const auth = await requireTeamSession(request);
  if (!auth.ok) return auth.response;

  let raw: Record<string, unknown>;
  try {
    raw = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  if (raw?.kind === "create") {
    const parsed = crmWalkinSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }
    try {
      const created = await createWalkinCrmEnquiry(
        parsed.data,
        auth.session.name
      );
      return NextResponse.json({
        ok: true,
        kind: "create",
        ...created,
      });
    } catch (err) {
      return serverErrorResponse(err, "Failed to create walk-in lead.");
    }
  }

  const parsed = crmFollowupSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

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
