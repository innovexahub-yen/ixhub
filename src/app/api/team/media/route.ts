import { NextRequest, NextResponse } from "next/server";
import {
  requireTeamSession,
  serverErrorResponse,
} from "@/lib/server/teamApiHelpers";
import { fetchTeamDriveMedia } from "@/lib/server/teamService";

function extractDriveId(raw: string): string | null {
  const trimmed = raw.trim();
  const dMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]{10,120})/);
  if (dMatch) return dMatch[1];
  const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,120})/);
  if (idMatch) return idMatch[1];
  if (/^[a-zA-Z0-9_-]{10,120}$/.test(trimmed)) return trimmed;
  return null;
}

export async function GET(request: NextRequest) {
  const auth = await requireTeamSession(request);
  if (!auth.ok) return auth.response;

  const idParam =
    request.nextUrl.searchParams.get("id") ||
    request.nextUrl.searchParams.get("url") ||
    "";
  const fileId = extractDriveId(idParam);
  if (!fileId) {
    return NextResponse.json(
      { ok: false, error: "Invalid Drive file identifier." },
      { status: 400 }
    );
  }

  try {
    const media = await fetchTeamDriveMedia(fileId);
    const safeName = media.fileName.replace(/["\r\n]/g, "_");
    return new NextResponse(new Uint8Array(media.buffer), {
      status: 200,
      headers: {
        "Content-Type": media.mimeType,
        "Content-Disposition": `inline; filename="${safeName}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    return serverErrorResponse(err, "Unable to retrieve private media.");
  }
}
