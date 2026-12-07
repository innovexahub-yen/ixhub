import type { ValidatedEnquiry } from "@/lib/validation/enquiries";
import { formatEnquirySheetRow } from "./googleSheets.ts";

export interface AppsScriptConfig {
  webAppUrl: string;
  secret: string;
}

export function getAppsScriptConfig(): AppsScriptConfig | null {
  const webAppUrl = process.env.GOOGLE_APPS_SCRIPT_URL?.trim();
  if (!webAppUrl) return null;

  return {
    webAppUrl,
    secret: process.env.GOOGLE_APPS_SCRIPT_SECRET?.trim() || "",
  };
}

export interface AppsScriptResult {
  mode: "apps_script" | "unconfigured";
  stored: boolean;
  tabName?: string;
  teamNotified: boolean;
  applicantConfirmed: boolean;
}

export async function submitToAppsScript(
  params: {
    referenceId: string;
    timestampIso: string;
    enquiry: ValidatedEnquiry;
    resumeReference: string;
  },
  deps: { fetchFn?: typeof fetch; config?: AppsScriptConfig | null } = {}
): Promise<AppsScriptResult> {
  const config =
    deps.config !== undefined ? deps.config : getAppsScriptConfig();
  if (!config) {
    return {
      mode: "unconfigured",
      stored: false,
      teamNotified: false,
      applicantConfirmed: false,
    };
  }

  const fetchFn = deps.fetchFn || fetch;
  const row = formatEnquirySheetRow(
    params.referenceId,
    params.timestampIso,
    params.enquiry,
    params.resumeReference
  );

  const response = await fetchFn(config.webAppUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    redirect: "follow",
    body: JSON.stringify({
      secret: config.secret,
      enquiryType: params.enquiry.enquiryType,
      referenceId: params.referenceId,
      timestampIso: params.timestampIso,
      resumeReference: params.resumeReference,
      enquiry: params.enquiry,
      row,
    }),
  });

  if (!response.ok) {
    throw new Error(`Apps Script request failed (${response.status})`);
  }

  const json = (await response.json().catch(() => null)) as {
    ok?: boolean;
    stored?: boolean;
    tabName?: string;
    teamNotified?: boolean;
    applicantConfirmed?: boolean;
    error?: string;
  } | null;

  if (!json || !json.ok || !json.stored) {
    throw new Error(
      json?.error || "Apps Script rejected or failed to store the enquiry."
    );
  }

  return {
    mode: "apps_script",
    stored: true,
    tabName: json.tabName,
    teamNotified: Boolean(json.teamNotified),
    applicantConfirmed: Boolean(json.applicantConfirmed),
  };
}
