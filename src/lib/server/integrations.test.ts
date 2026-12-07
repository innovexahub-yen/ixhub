import { describe, it } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import {
  createServiceAccountJwt,
  appendEnquiryToGoogleSheet,
} from "./googleSheets.ts";
import { submitToAppsScript } from "./appsScript.ts";
import { dispatchEnquiryEmails } from "./emailProvider.ts";
import { validateResumeFileMeta } from "./resumeStorage.ts";
import { parseEnquiryPayload } from "../validation/enquiries.ts";

describe("Google Sheets integration", () => {
  it("signs an RS256 service account JWT and appends a formatted row", async () => {
    const { privateKey } = crypto.generateKeyPairSync("rsa", {
      modulusLength: 2048,
      privateKeyEncoding: { type: "pkcs8", format: "pem" },
      publicKeyEncoding: { type: "spki", format: "pem" },
    });

    const jwt = createServiceAccountJwt(
      "ixhub-bot@project.iam.gserviceaccount.com",
      privateKey,
      1700000000
    );
    assert.equal(jwt.split(".").length, 3);

    const parsed = parseEnquiryPayload({
      enquiryType: "student",
      fullName: "Priya N",
      email: "priya@example.com",
      phone: "9876543210",
      organization: "State University",
      qualification: "B.Sc CS",
      areaOfInterest: "Career-Focused Courses & Skill Development",
      programInterested: "Data Science",
      consent: true,
    });
    assert.equal(parsed.success, true);
    if (!parsed.success) return;

    const calls: string[] = [];
    const mockFetch: typeof fetch = async (url, init) => {
      const target = String(url);
      calls.push(target);
      if (target.includes("oauth2.googleapis.com/token")) {
        return new Response(JSON.stringify({ access_token: "mock-token" }), {
          status: 200,
        });
      }
      if (target.includes("sheets.googleapis.com")) {
        const body = JSON.parse(String(init?.body));
        assert.equal(body.values[0][3], "Priya N");
        assert.equal(body.values[0][15], "storage://s3/bucket/resume.pdf");
        return new Response(JSON.stringify({ updates: { updatedRows: 1 } }), {
          status: 200,
        });
      }
      return new Response("Not found", { status: 404 });
    };

    const result = await appendEnquiryToGoogleSheet(
      {
        referenceId: "IXH-TEST-1",
        timestampIso: "2026-12-08T00:00:00.000Z",
        enquiry: parsed.data,
        resumeReference: "storage://s3/bucket/resume.pdf",
      },
      {
        fetchFn: mockFetch,
        config: {
          spreadsheetId: "sheet-123",
          serviceAccountEmail: "ixhub-bot@project.iam.gserviceaccount.com",
          privateKey,
          tabs: {
            student: "Student Enquiries",
            internship: "Internship Applications",
            college: "College Partnerships",
            employer: "Employer Enquiries",
            general: "General Enquiries",
          },
        },
      }
    );

    assert.equal(result.stored, true);
    assert.equal(result.tabName, "Student Enquiries");
    assert.equal(calls.length, 2);
  });
});

describe("Google Apps Script all-in-one integration", () => {
  it("posts formatted row and enquiry metadata to Apps Script Web App", async () => {
    const parsed = parseEnquiryPayload({
      enquiryType: "college",
      institutionName: "Hosur Engineering College",
      contactPerson: "Dr. Anitha",
      designation: "Placement Officer",
      email: "tpo@hec.edu.in",
      phone: "9876543210",
      institutionLocation: "Hosur, Tamil Nadu",
      partnershipRequirements: ["Campus Skill Assessments"],
      consent: true,
    });
    assert.equal(parsed.success, true);
    if (!parsed.success) return;

    const mockFetch: typeof fetch = async (url, init) => {
      assert.equal(String(url), "https://script.google.com/macros/s/test/exec");
      assert.equal(init?.redirect, "follow");
      const body = JSON.parse(String(init?.body));
      assert.equal(body.secret, "my-secret");
      assert.equal(body.enquiryType, "college");
      assert.equal(body.row[3], "Hosur Engineering College");
      return new Response(
        JSON.stringify({
          ok: true,
          stored: true,
          tabName: "College Partnerships",
          teamNotified: true,
          applicantConfirmed: true,
        }),
        { status: 200 }
      );
    };

    const result = await submitToAppsScript(
      {
        referenceId: "IXH-AS-1",
        timestampIso: "2026-12-08T00:00:00.000Z",
        enquiry: parsed.data,
        resumeReference: "",
      },
      {
        fetchFn: mockFetch,
        config: {
          webAppUrl: "https://script.google.com/macros/s/test/exec",
          secret: "my-secret",
        },
      }
    );

    assert.equal(result.stored, true);
    assert.equal(result.tabName, "College Partnerships");
    assert.equal(result.teamNotified, true);
    assert.equal(result.applicantConfirmed, true);
  });
});

describe("Email provider adapter", () => {
  it("dispatches team notification and applicant confirmation via resend", async () => {
    const prevProvider = process.env.EMAIL_PROVIDER;
    const prevKey = process.env.RESEND_API_KEY;
    const prevFrom = process.env.EMAIL_FROM;
    const prevTeam = process.env.TEAM_NOTIFICATION_EMAIL;
    const prevConfirm = process.env.SEND_APPLICANT_CONFIRMATION;

    process.env.EMAIL_PROVIDER = "resend";
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.EMAIL_FROM = "noreply@ixhub.in";
    process.env.TEAM_NOTIFICATION_EMAIL = "admissions@ixhub.in";
    process.env.SEND_APPLICANT_CONFIRMATION = "true";

    const parsed = parseEnquiryPayload({
      enquiryType: "employer",
      companyName: "Acme Labs",
      contactPerson: "Vikram",
      email: "vikram@acmelabs.in",
      phone: "9876543210",
      hiringRequirements: "Entry-Level Full-Time Hiring",
      skillsOrRoles: "Python, Cloud",
      consent: true,
    });
    assert.equal(parsed.success, true);
    if (!parsed.success) return;

    const sentTo: string[] = [];
    const mockFetch: typeof fetch = async (_url, init) => {
      const payload = JSON.parse(String(init?.body));
      sentTo.push(payload.to[0]);
      return new Response(JSON.stringify({ id: "email_1" }), { status: 200 });
    };

    try {
      const outcome = await dispatchEnquiryEmails(
        {
          referenceId: "IXH-TEST-2",
          timestampIso: "2026-12-08T00:00:00.000Z",
          enquiry: parsed.data,
          resumeReference: "",
        },
        { fetchFn: mockFetch }
      );

      assert.equal(outcome.teamNotified, true);
      assert.equal(outcome.applicantConfirmed, true);
      assert.deepEqual(sentTo, ["admissions@ixhub.in", "vikram@acmelabs.in"]);
    } finally {
      process.env.EMAIL_PROVIDER = prevProvider;
      process.env.RESEND_API_KEY = prevKey;
      process.env.EMAIL_FROM = prevFrom;
      process.env.TEAM_NOTIFICATION_EMAIL = prevTeam;
      process.env.SEND_APPLICANT_CONFIRMATION = prevConfirm;
    }
  });
});

describe("Resume validation", () => {
  it("accepts genuine PDF headers and rejects disguised files", () => {
    const validPdf = validateResumeFileMeta(
      "resume.pdf",
      "application/pdf",
      Buffer.from("%PDF-1.4\n...")
    );
    assert.equal(validPdf.valid, true);

    const fakePdf = validateResumeFileMeta(
      "malware.pdf",
      "application/pdf",
      Buffer.from("MZ\x90\x00not a pdf")
    );
    assert.equal(fakePdf.valid, false);

    const badExt = validateResumeFileMeta(
      "script.sh",
      "text/plain",
      Buffer.from("#!/bin/sh")
    );
    assert.equal(badExt.valid, false);
  });
});
