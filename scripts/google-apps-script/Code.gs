/**
 * ============================================================================
 * INNOVEXA HUB (IXHUB) — GOOGLE APPS SCRIPT BACKEND
 * ============================================================================
 * One-stop Google Sheets table creator + form submission receiver + Emailer
 * using Google Workspace MailApp (no Google Cloud Service Account or Resend
 * API required).
 *
 * SETUP INSTRUCTIONS:
 * 1. Open a new private Google Spreadsheet -> Extensions -> Apps Script.
 * 2. Paste this entire file into Code.gs and save.
 * 3. In Apps Script -> Project Settings (gear icon) -> Script Properties:
 *      - APPS_SCRIPT_SECRET : any long random secret string (must match
 *        GOOGLE_APPS_SCRIPT_SECRET in your .env / Vercel Environment Variables)
 *      - TEAM_NOTIFICATION_EMAIL : (optional) inbox to receive alerts;
 *        defaults to the Google Sheet owner's Gmail/Workspace address.
 *      - SEND_APPLICANT_CONFIRMATION : "true" or "false" (defaults to "true").
 * 4. Run `setupTables()` once from the Apps Script editor (or reload the
 *    Sheet and click menu "IXHUB Setup -> Create / Format All 5 Tables")
 *    and authorize permissions when prompted.
 * 5. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 *    Copy the Web App URL ending in `/exec` and set it as
 *    `GOOGLE_APPS_SCRIPT_URL` in your .env / Vercel Environment Variables.
 * ============================================================================
 */

var TABLE_SCHEMAS = {
  student: {
    tabName: "Student Enquiries",
    headers: [
      "Timestamp",
      "Reference ID",
      "Enquiry Type",
      "Full Name",
      "Email",
      "Phone",
      "College / Org",
      "Qualification",
      "Area of Interest",
      "Program Interested",
      "Age / Guardian Info",
      "Portfolio URL",
      "Message",
      "Source Page",
      "Consent",
      "Resume Ref",
    ],
  },
  internship: {
    tabName: "Internship Applications",
    headers: [
      "Timestamp",
      "Reference ID",
      "Enquiry Type",
      "Full Name",
      "Email",
      "Phone",
      "College",
      "Qualification",
      "Skill Domain",
      "Internship Pathway",
      "Age / Guardian Info",
      "Portfolio URL",
      "Message",
      "Source Page",
      "Consent",
      "Resume Ref",
    ],
  },
  college: {
    tabName: "College Partnerships",
    headers: [
      "Timestamp",
      "Reference ID",
      "Enquiry Type",
      "Institution Name",
      "Contact Person",
      "Designation",
      "Official Email",
      "Phone",
      "Location",
      "Partnership Requirements",
      "Message",
      "Source Page",
      "Consent",
    ],
  },
  employer: {
    tabName: "Employer Enquiries",
    headers: [
      "Timestamp",
      "Reference ID",
      "Enquiry Type",
      "Company Name",
      "Contact Person",
      "Work Email",
      "Phone",
      "Hiring Requirement",
      "Skills / Roles",
      "Positions",
      "Message",
      "Source Page",
      "Consent",
    ],
  },
  general: {
    tabName: "General Enquiries",
    headers: [
      "Timestamp",
      "Reference ID",
      "Enquiry Type",
      "Full Name",
      "Email",
      "Phone",
      "Audience Role",
      "Message",
      "Source Page",
      "Consent",
    ],
  },
};

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("IXHUB Setup")
    .addItem("Create / Format All 5 Tables", "setupTables")
    .addItem("Check Remaining Daily Email Quota", "showEmailQuota")
    .addToUi();
}

function showEmailQuota() {
  var remaining = MailApp.getRemainingDailyQuota();
  SpreadsheetApp.getUi().alert(
    "Remaining Apps Script daily email quota: " + remaining
  );
}

/**
 * Automatically creates and formats all 5 Innovexa Hub enquiry tabs.
 */
function setupTables() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var keys = Object.keys(TABLE_SCHEMAS);

  for (var i = 0; i < keys.length; i++) {
    var schema = TABLE_SCHEMAS[keys[i]];
    ensureFormattedSheet_(ss, schema.tabName, schema.headers);
  }

  // Remove empty default Sheet1 if all 5 tabs exist
  var defaultSheet = ss.getSheetByName("Sheet1");
  if (defaultSheet && ss.getSheets().length > 1) {
    var hasValues = defaultSheet.getLastRow() > 0 || defaultSheet.getLastColumn() > 0;
    if (!hasValues) {
      ss.deleteSheet(defaultSheet);
    }
  }
}

function ensureFormattedSheet_(ss, tabName, headers) {
  var sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
  }

  var headerRange = sheet.getRange(1, 1, 1, headers.length);
  var existingFirstRow = headerRange.getValues()[0];
  var isEmptyHeader = existingFirstRow.every(function (cell) {
    return String(cell).trim() === "";
  });

  if (isEmptyHeader) {
    headerRange.setValues([headers]);
  }

  headerRange
    .setBackground("#192952")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setFontSize(10)
    .setVerticalAlignment("middle")
    .setWrap(true);

  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 34);

  for (var c = 1; c <= headers.length; c++) {
    var width = c <= 3 ? 170 : c >= headers.length - 3 ? 210 : 185;
    sheet.setColumnWidth(c, width);
  }

  if (!sheet.getFilter()) {
    sheet.getRange(1, 1, 1, headers.length).createFilter();
  }

  if (sheet.getBandings().length === 0) {
    sheet
      .getRange(1, 1, Math.max(sheet.getMaxRows(), 2), headers.length)
      .applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false);
  }

  return sheet;
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function escapeHtml_(val) {
  return String(val || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function doGet() {
  return jsonResponse_({
    ok: true,
    service: "Innovexa Hub Apps Script Endpoint",
  });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: "Empty request body" });
    }

    var payload = JSON.parse(e.postData.contents);
    var props = PropertiesService.getScriptProperties();
    var expectedSecret = (props.getProperty("APPS_SCRIPT_SECRET") || "").trim();

    if (expectedSecret && payload.secret !== expectedSecret) {
      return jsonResponse_({ ok: false, error: "Unauthorized" });
    }

    var enquiryType = String(payload.enquiryType || "").trim();
    var schema = TABLE_SCHEMAS[enquiryType];
    if (!schema) {
      return jsonResponse_({ ok: false, error: "Unsupported enquiryType" });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ensureFormattedSheet_(ss, schema.tabName, schema.headers);

    var row = Array.isArray(payload.row) ? payload.row : [];
    if (row.length === 0) {
      return jsonResponse_({ ok: false, error: "Missing row data" });
    }

    sheet.appendRow(row);

    var teamNotified = sendTeamNotification_(props, payload, schema);
    var applicantConfirmed = sendApplicantConfirmation_(props, payload);

    return jsonResponse_({
      ok: true,
      stored: true,
      tabName: schema.tabName,
      teamNotified: teamNotified,
      applicantConfirmed: applicantConfirmed,
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : "Apps Script error",
    });
  } finally {
    lock.releaseLock();
  }
}

function sendTeamNotification_(props, payload, schema) {
  var teamEmail = (
    props.getProperty("TEAM_NOTIFICATION_EMAIL") ||
    Session.getEffectiveUser().getEmail() ||
    ""
  ).trim();

  if (!teamEmail) return false;

  var enquiry = payload.enquiry || {};
  var referenceId = String(payload.referenceId || "");
  var timestampIso = String(payload.timestampIso || new Date().toISOString());
  var applicantEmail = String(enquiry.email || "").trim();

  var rowsHtml = "";
  for (var i = 0; i < schema.headers.length; i++) {
    var label = schema.headers[i];
    var val = payload.row && payload.row[i] !== undefined ? payload.row[i] : "";
    rowsHtml +=
      '<tr>' +
      '<td style="padding:8px 12px;border:1px solid #E2E8F0;background:#F7F9FC;font-weight:600;color:#192952;width:210px;">' +
      escapeHtml_(label) +
      "</td>" +
      '<td style="padding:8px 12px;border:1px solid #E2E8F0;color:#1E293B;">' +
      escapeHtml_(val) +
      "</td>" +
      "</tr>";
  }

  var subject =
    "[Innovexa Hub] New " + schema.tabName + " — " + referenceId;

  var plainLines = [
    "New Innovexa Hub Enquiry",
    "Category: " + schema.tabName,
    "Reference ID: " + referenceId,
    "Submitted At: " + timestampIso,
    "",
  ];
  for (var j = 0; j < schema.headers.length; j++) {
    plainLines.push(schema.headers[j] + ": " + (payload.row[j] || ""));
  }

  var htmlBody =
    '<div style="font-family:Arial,sans-serif;max-width:680px;margin:0 auto;color:#192952;">' +
    '<div style="background:#192952;color:#FFFFFF;padding:18px 24px;border-radius:8px 8px 0 0;">' +
    '<div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#93C5FD;font-weight:bold;">IXHUB · Innovexa Hub</div>' +
    '<h2 style="margin:6px 0 0 0;font-size:20px;">New ' +
    escapeHtml_(schema.tabName) +
    "</h2>" +
    "</div>" +
    '<div style="padding:20px 24px;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 8px 8px;background:#FFFFFF;">' +
    '<p style="margin-top:0;font-size:13px;color:#475569;">Reference ID: <strong>' +
    escapeHtml_(referenceId) +
    "</strong></p>" +
    '<table style="width:100%;border-collapse:collapse;font-size:13px;">' +
    rowsHtml +
    "</table>" +
    "</div>" +
    "</div>";

  try {
    var options = {
      name: "Innovexa Hub Enquiries",
      htmlBody: htmlBody,
    };
    if (applicantEmail) {
      options.replyTo = applicantEmail;
    }
    MailApp.sendEmail(teamEmail, subject, plainLines.join("\n"), options);
    return true;
  } catch (err) {
    return false;
  }
}

function sendApplicantConfirmation_(props, payload) {
  var shouldSend =
    (props.getProperty("SEND_APPLICANT_CONFIRMATION") || "true").trim() !==
    "false";
  if (!shouldSend) return false;

  var enquiry = payload.enquiry || {};
  var toEmail = String(enquiry.email || "").trim();
  if (!toEmail) return false;

  var name = String(
    enquiry.fullName || enquiry.contactPerson || "Applicant"
  ).trim();
  var referenceId = String(payload.referenceId || "");
  var enquiryType = String(payload.enquiryType || "enquiry");

  var subject = "Innovexa Hub — We Received Your Enquiry (" + referenceId + ")";
  var textBody = [
    "Hello " + name + ",",
    "",
    "Thank you for connecting with Innovexa Hub.",
    "Your " +
      enquiryType +
      " enquiry has been received with Reference ID: " +
      referenceId +
      ".",
    "Our team will review your details and reach out with relevant next steps.",
    "",
    "Warm regards,",
    "Innovexa Hub Team",
    "Hosur, Tamil Nadu, India",
  ].join("\n");

  var htmlBody =
    '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#192952;">' +
    '<div style="background:#192952;color:#FFFFFF;padding:18px 24px;border-radius:8px 8px 0 0;">' +
    '<div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#93C5FD;font-weight:bold;">IXHUB · Innovexa Hub</div>' +
    '<h2 style="margin:6px 0 0 0;font-size:20px;">Enquiry Received</h2>' +
    "</div>" +
    '<div style="padding:24px;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 8px 8px;background:#FFFFFF;line-height:1.6;font-size:14px;color:#1E293B;">' +
    "<p>Hello " +
    escapeHtml_(name) +
    ",</p>" +
    "<p>Thank you for connecting with <strong>Innovexa Hub</strong>.</p>" +
    "<p>We have recorded your <strong>" +
    escapeHtml_(enquiryType) +
    '</strong> submission under Reference ID <code style="background:#F7F9FC;border:1px solid #E2E8F0;padding:2px 6px;border-radius:4px;color:#3558F7;font-weight:bold;">' +
    escapeHtml_(referenceId) +
    "</code>. Our team will review your information and follow up with next steps.</p>" +
    '<hr style="border:none;border-top:1px solid #E2E8F0;margin:20px 0;" />' +
    '<p style="font-size:12px;color:#475569;margin-bottom:0;">Innovexa Hub · Bridging the gap between education and employment.<br/>Hosur, Tamil Nadu, India</p>' +
    "</div>" +
    "</div>";

  try {
    MailApp.sendEmail(toEmail, subject, textBody, {
      name: "Innovexa Hub",
      htmlBody: htmlBody,
    });
    return true;
  } catch (err) {
    return false;
  }
}
