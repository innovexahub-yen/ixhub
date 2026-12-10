import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import {
  parseEnquiryPayload,
  type ValidatedEnquiry,
} from "@/lib/validation/enquiries";
import { storePrivateResume } from "@/lib/server/resumeStorage";
import { appendEnquiryToGoogleSheet } from "@/lib/server/googleSheets";
import { submitToAppsScript } from "@/lib/server/appsScript";
import { dispatchEnquiryEmails } from "@/lib/server/emailProvider";
import { notifyWorkspacePush } from "@/lib/server/teamService";

function describeEnquiryForPush(enquiry: ValidatedEnquiry): {
  name: string;
  detail: string;
} {
  if (enquiry.enquiryType === "student") {
    return {
      name: enquiry.fullName,
      detail: `${enquiry.programInterested} · ${enquiry.phone}`,
    };
  }
  if (enquiry.enquiryType === "internship") {
    return {
      name: enquiry.fullName,
      detail: `${enquiry.internshipInterest} · ${enquiry.phone}`,
    };
  }
  if (enquiry.enquiryType === "college") {
    return {
      name: enquiry.institutionName,
      detail: `${enquiry.contactPerson} · ${enquiry.phone}`,
    };
  }
  if (enquiry.enquiryType === "employer") {
    return {
      name: enquiry.companyName,
      detail: `${enquiry.contactPerson} · ${enquiry.phone}`,
    };
  }
  return {
    name: enquiry.fullName,
    detail: `${enquiry.audienceRole} · ${enquiry.phone}`,
  };
}

export interface SubmissionOutcome {
  ok: true;
  referenceId: string;
  enquiryType: ValidatedEnquiry["enquiryType"];
  storageMode:
    | "apps_script"
    | "google_sheets"
    | "local_dev_fallback"
    | "email_only";
  teamNotified: boolean;
  applicantConfirmed: boolean;
  resumeStored: boolean;
}

async function writeLocalDevFallbackRecord(record: Record<string, unknown>) {
  const dir = path.join(process.cwd(), ".local_enquiries");
  await fs.mkdir(dir, { recursive: true, mode: 0o700 });
  const filePath = path.join(dir, "submissions.ndjson");
  await fs.appendFile(filePath, `${JSON.stringify(record)}\n`, {
    mode: 0o600,
  });
}

export async function processEnquirySubmission(params: {
  rawPayload: Record<string, unknown>;
  resumeFile?: File | null;
}): Promise<
  | SubmissionOutcome
  | {
      ok: false;
      status: number;
      error: string;
      fieldErrors?: Record<string, string[]>;
    }
> {
  const parsed = parseEnquiryPayload(params.rawPayload);
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      error: parsed.error,
      fieldErrors: parsed.fieldErrors,
    };
  }

  const enquiry = parsed.data;
  const referenceId = `IXH-${new Date()
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, "")}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const timestampIso = new Date().toISOString();

  // Handle optional resume file securely
  let resumeReference = "";
  let resumeStored = false;
  if (params.resumeFile && params.resumeFile.size > 0) {
    try {
      const uploaded = await storePrivateResume(
        params.resumeFile,
        enquiry.enquiryType
      );
      resumeReference = uploaded.reference;
      resumeStored = uploaded.stored;
    } catch (err) {
      return {
        ok: false,
        status: 400,
        error:
          err instanceof Error
            ? err.message
            : "Resume upload failed validation.",
      };
    }
  }

  // Option A: Google Apps Script Web App (handles Sheets row + MailApp emails)
  let appsScriptResult: Awaited<ReturnType<typeof submitToAppsScript>>;
  try {
    appsScriptResult = await submitToAppsScript({
      referenceId,
      timestampIso,
      enquiry,
      resumeReference,
    });
  } catch (err) {
    console.error("[enquiries] Google Apps Script error:", err);
    return {
      ok: false,
      status: 502,
      error:
        "Unable to save your submission right now. Please try again shortly.",
    };
  }

  if (appsScriptResult.stored) {
    const extraEmail = await dispatchEnquiryEmails({
      referenceId,
      timestampIso,
      enquiry,
      resumeReference,
    });

    const pushMeta = describeEnquiryForPush(enquiry);
    await notifyWorkspacePush({
      title: `New Enquiry: ${pushMeta.name}`,
      body: `${enquiry.enquiryType.toUpperCase()} · ${pushMeta.detail}`,
      soundKind: "crm",
      targetTab: "crm",
      refId: referenceId,
    });

    return {
      ok: true,
      referenceId,
      enquiryType: enquiry.enquiryType,
      storageMode: "apps_script",
      teamNotified: appsScriptResult.teamNotified || extraEmail.teamNotified,
      applicantConfirmed:
        appsScriptResult.applicantConfirmed || extraEmail.applicantConfirmed,
      resumeStored,
    };
  }

  // Option B: Direct Google Sheets API + Email adapter
  let sheetsResult: Awaited<ReturnType<typeof appendEnquiryToGoogleSheet>>;
  try {
    sheetsResult = await appendEnquiryToGoogleSheet({
      referenceId,
      timestampIso,
      enquiry,
      resumeReference,
    });
  } catch (err) {
    console.error("[enquiries] Google Sheets error:", err);
    return {
      ok: false,
      status: 502,
      error:
        "Unable to save your submission right now. Please try again shortly.",
    };
  }

  // Notification adapter
  const emailResult = await dispatchEnquiryEmails({
    referenceId,
    timestampIso,
    enquiry,
    resumeReference,
  });

  let storageMode: SubmissionOutcome["storageMode"] = "google_sheets";

  if (!sheetsResult.stored) {
    const allowFallback =
      process.env.NODE_ENV !== "production" ||
      process.env.ALLOW_UNCONFIGURED_LEAD_FALLBACK === "true";

    if (emailResult.teamNotified) {
      storageMode = "email_only";
    } else if (allowFallback) {
      await writeLocalDevFallbackRecord({
        referenceId,
        timestampIso,
        enquiryType: enquiry.enquiryType,
        resumeReference,
        sourcePage: enquiry.sourcePage,
        enquiry,
      });
      storageMode = "local_dev_fallback";
    } else {
      return {
        ok: false,
        status: 503,
        error:
          "Enquiry persistence is not configured yet. Please configure Google Sheets or email notifications.",
      };
    }
  }

  const pushMeta = describeEnquiryForPush(enquiry);
  await notifyWorkspacePush({
    title: `New Enquiry: ${pushMeta.name}`,
    body: `${enquiry.enquiryType.toUpperCase()} · ${pushMeta.detail}`,
    soundKind: "crm",
    targetTab: "crm",
    refId: referenceId,
  });

  return {
    ok: true,
    referenceId,
    enquiryType: enquiry.enquiryType,
    storageMode,
    teamNotified: emailResult.teamNotified,
    applicantConfirmed: emailResult.applicantConfirmed,
    resumeStored,
  };
}
