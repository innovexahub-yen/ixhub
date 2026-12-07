import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/server/rateLimit";
import { getResumeCapabilities } from "@/lib/server/resumeStorage";
import { processEnquirySubmission } from "@/lib/server/enquiriesService";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "unknown";
}

export async function GET() {
  const resume = getResumeCapabilities();
  return NextResponse.json({
    resumeUploadEnabled: resume.enabled,
    maxResumeBytes: resume.maxSizeBytes,
    acceptedResumeExtensions: resume.acceptedExtensions,
  });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`enquiries:${ip}`, 12, 10 * 60 * 1000);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many submissions from your connection. Please try again shortly.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  const contentType = request.headers.get("content-type") || "";
  let rawPayload: Record<string, unknown> = {};
  let resumeFile: File | null = null;

  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const jsonField = formData.get("payload");
      if (typeof jsonField === "string") {
        rawPayload = JSON.parse(jsonField) as Record<string, unknown>;
      } else {
        for (const [key, value] of formData.entries()) {
          if (key === "resume" && value instanceof File) {
            resumeFile = value;
          } else if (typeof value === "string") {
            rawPayload[key] = value;
          }
        }
      }
      const uploaded = formData.get("resume");
      if (uploaded instanceof File && uploaded.size > 0) {
        resumeFile = uploaded;
      }
    } else {
      rawPayload = (await request.json()) as Record<string, unknown>;
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "Malformed request payload." },
      { status: 400 }
    );
  }

  const result = await processEnquirySubmission({ rawPayload, resumeFile });

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: result.error,
        fieldErrors: result.fieldErrors,
      },
      { status: result.status }
    );
  }

  return NextResponse.json(result, { status: 201 });
}
