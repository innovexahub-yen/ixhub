import { NextRequest, NextResponse } from "next/server";
import {
  requireTeamSession,
  serverErrorResponse,
} from "@/lib/server/teamApiHelpers";
import { upsertDailyStandup, upsertTeamTask } from "@/lib/server/teamService";
import { dailyStandupSchema, teamTaskSchema } from "@/lib/validation/team";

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

  const kind = raw?.kind === "standup" ? "standup" : "task";

  if (kind === "standup") {
    const parsed = dailyStandupSchema.safeParse(raw);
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
      const standup = await upsertDailyStandup(
        parsed.data,
        auth.session.name,
        auth.session.role
      );
      return NextResponse.json({ ok: true, kind: "standup", standup });
    } catch (err) {
      return serverErrorResponse(err, "Failed to submit daily standup.");
    }
  }

  const parsed = teamTaskSchema.safeParse(raw);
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
    const task = await upsertTeamTask(parsed.data, auth.session.name);
    return NextResponse.json({ ok: true, kind: "task", task });
  } catch (err) {
    return serverErrorResponse(err, "Failed to save task.");
  }
}
