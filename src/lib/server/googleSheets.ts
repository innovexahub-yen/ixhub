import crypto from "node:crypto";
import type { EnquiryType, ValidatedEnquiry } from "@/lib/validation/enquiries";

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  serviceAccountEmail: string;
  privateKey: string;
  tabs: Record<EnquiryType, string>;
}

export function getGoogleSheetsConfig(): GoogleSheetsConfig | null {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim();
  const serviceAccountEmail =
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const rawPrivateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

  if (!spreadsheetId || !serviceAccountEmail || !rawPrivateKey) {
    return null;
  }

  const privateKey = rawPrivateKey.replace(/\\n/g, "\n").trim();

  return {
    spreadsheetId,
    serviceAccountEmail,
    privateKey,
    tabs: {
      student: process.env.GOOGLE_SHEET_TAB_STUDENTS || "Student Enquiries",
      internship:
        process.env.GOOGLE_SHEET_TAB_INTERNSHIPS || "Internship Applications",
      college:
        process.env.GOOGLE_SHEET_TAB_COLLEGES || "College Partnerships",
      employer:
        process.env.GOOGLE_SHEET_TAB_EMPLOYERS || "Employer Enquiries",
      general: process.env.GOOGLE_SHEET_TAB_GENERAL || "General Enquiries",
    },
  };
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

export function createServiceAccountJwt(
  serviceAccountEmail: string,
  privateKey: string,
  nowSeconds = Math.floor(Date.now() / 1000)
): string {
  const header = { alg: "RS256", typ: "JWT" };
  const payload = {
    iss: serviceAccountEmail,
    scope: "https://www.googleapis.com/auth/spreadsheets",
    aud: "https://oauth2.googleapis.com/token",
    iat: nowSeconds,
    exp: nowSeconds + 3600,
  };

  const signingInput = `${base64UrlEncode(
    JSON.stringify(header)
  )}.${base64UrlEncode(JSON.stringify(payload))}`;

  const signer = crypto.createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(privateKey);

  return `${signingInput}.${base64UrlEncode(signature)}`;
}

async function fetchGoogleAccessToken(
  config: GoogleSheetsConfig,
  fetchFn: typeof fetch
): Promise<string> {
  const assertion = createServiceAccountJwt(
    config.serviceAccountEmail,
    config.privateKey
  );

  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion,
  });

  const res = await fetchFn("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!res.ok) {
    throw new Error(`Google OAuth token exchange failed (${res.status})`);
  }

  const json = (await res.json()) as { access_token?: string };
  if (!json.access_token) {
    throw new Error("Google OAuth token response missing access_token");
  }
  return json.access_token;
}

export function formatEnquirySheetRow(
  referenceId: string,
  timestampIso: string,
  enquiry: ValidatedEnquiry,
  resumeReference: string
): string[] {
  switch (enquiry.enquiryType) {
    case "student":
      return [
        timestampIso,
        referenceId,
        "Student Enquiry",
        enquiry.fullName,
        enquiry.email,
        enquiry.phone,
        enquiry.organization,
        enquiry.qualification,
        enquiry.areaOfInterest,
        enquiry.programInterested,
        enquiry.ageGroup === "under_18"
          ? `Under 18 | Guardian: ${enquiry.guardianName} (${enquiry.guardianContact}) | Guardian Consent: ${enquiry.guardianConsent}`
          : "18+",
        enquiry.portfolioUrl || "",
        enquiry.message || "",
        enquiry.sourcePage || "/",
        `Consent: ${enquiry.consent}`,
        resumeReference || "Not uploaded",
      ];
    case "internship":
      return [
        timestampIso,
        referenceId,
        "Internship Application",
        enquiry.fullName,
        enquiry.email,
        enquiry.phone,
        enquiry.college,
        enquiry.qualification,
        enquiry.skillDomain,
        enquiry.internshipInterest,
        enquiry.ageGroup === "under_18"
          ? `Under 18 | Guardian: ${enquiry.guardianName} (${enquiry.guardianContact}) | Guardian Consent: ${enquiry.guardianConsent}`
          : "18+",
        enquiry.portfolioUrl || "",
        enquiry.message || "",
        enquiry.sourcePage || "/",
        `Consent: ${enquiry.consent}`,
        resumeReference || "Not uploaded",
      ];
    case "college":
      return [
        timestampIso,
        referenceId,
        "College Partnership",
        enquiry.institutionName,
        enquiry.contactPerson,
        enquiry.designation,
        enquiry.email,
        enquiry.phone,
        enquiry.institutionLocation,
        enquiry.partnershipRequirements.join("; "),
        enquiry.message || "",
        enquiry.sourcePage || "/for-colleges",
        `Consent: ${enquiry.consent}`,
      ];
    case "employer":
      return [
        timestampIso,
        referenceId,
        "Employer Enquiry",
        enquiry.companyName,
        enquiry.contactPerson,
        enquiry.email,
        enquiry.phone,
        enquiry.hiringRequirements,
        enquiry.skillsOrRoles,
        enquiry.numberOfPositions || "Not specified",
        enquiry.message || "",
        enquiry.sourcePage || "/for-employers",
        `Consent: ${enquiry.consent}`,
      ];
    case "general":
      return [
        timestampIso,
        referenceId,
        "General Enquiry",
        enquiry.fullName,
        enquiry.email,
        enquiry.phone,
        enquiry.audienceRole,
        enquiry.message,
        enquiry.sourcePage || "/contact",
        `Consent: ${enquiry.consent}`,
      ];
  }
}

export async function appendEnquiryToGoogleSheet(
  params: {
    referenceId: string;
    timestampIso: string;
    enquiry: ValidatedEnquiry;
    resumeReference: string;
  },
  deps: { fetchFn?: typeof fetch; config?: GoogleSheetsConfig | null } = {}
): Promise<{ stored: boolean; tabName?: string; mode: "google_sheets" | "unconfigured" }> {
  const config =
    deps.config !== undefined ? deps.config : getGoogleSheetsConfig();
  if (!config) {
    return { stored: false, mode: "unconfigured" };
  }

  const fetchFn = deps.fetchFn || fetch;
  const accessToken = await fetchGoogleAccessToken(config, fetchFn);
  const tabName = config.tabs[params.enquiry.enquiryType];
  const row = formatEnquirySheetRow(
    params.referenceId,
    params.timestampIso,
    params.enquiry,
    params.resumeReference
  );

  const range = encodeURIComponent(`'${tabName}'!A1`);
  const endpoint = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    config.spreadsheetId
  )}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;

  const response = await fetchFn(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ values: [row] }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(
      `Google Sheets append failed (${response.status}): ${errText.slice(0, 200)}`
    );
  }

  return { stored: true, tabName, mode: "google_sheets" };
}
