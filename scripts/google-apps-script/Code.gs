/**
 * ============================================================================
 * INNOVEXA HUB (IXHUB) — GOOGLE APPS SCRIPT BACKEND
 * ============================================================================
 * One-stop Google Sheets table creator + public enquiry receiver + Emailer +
 * Internal Team PWA API (CRM, SSP Onboarding + Google Drive Photo/Signature
 * uploads, Tasks & Standups, Partnerships, Cohort & Placements, Team Members).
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
 *      - SSP_DRIVE_FOLDER_ID : (optional) Google Drive folder ID where SSP
 *        student photos, signatures & documents are saved. If omitted, a folder
 *        named "IXHUB Team Uploads" is created automatically in your Drive.
 * 4. Run `setupTables()` once from the Apps Script editor (or reload the
 *    Sheet and click menu "IXHUB Setup -> Create / Format All Tables")
 *    and authorize Sheets, MailApp, and Google Drive permissions when prompted.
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

var TEAM_TABLE_SCHEMAS = {
  ssp: {
    tabName: "SSP Onboarding",
    idColumn: 2, // Reference ID
    headers: [
      "Timestamp",
      "Reference ID",
      "Full Name",
      "DOB",
      "Gender",
      "Blood Group",
      "Phone",
      "WhatsApp",
      "Email",
      "Current City",
      "Permanent Address",
      "Pin Code",
      "Aadhaar Last4 / Reg No",
      "College / School",
      "Department",
      "Year / Batch",
      "Qualification",
      "SSP Track",
      "Career Goal",
      "Age Group",
      "Guardian Name",
      "Guardian Relation",
      "Guardian Phone",
      "Emergency Contact",
      "Program Fee",
      "Discount / Scholarship",
      "Amount Paid",
      "Payment Mode",
      "Transaction Ref",
      "Counselor Name",
      "Batch Start Date",
      "Photo Drive URL",
      "Student Signature URL",
      "Guardian Signature URL",
      "Document Drive URL",
      "Declaration Consent",
      "Terms & Refund Consent",
      "Onboarded By",
      "Next Due Date",
      "Onboarding Notes",
      "Checklist JSON",
    ],
  },
  crm: {
    tabName: "CRM Followups",
    idColumn: 1, // Reference ID
    headers: [
      "Reference ID",
      "Enquiry Type",
      "Status",
      "Assigned To",
      "Follow-up Date",
      "Call Notes",
      "Updated By",
      "Updated At",
    ],
  },
  tasks: {
    tabName: "Team Tasks",
    idColumn: 1, // Task ID
    headers: [
      "Task ID",
      "Title",
      "Description",
      "Assignee",
      "Priority",
      "Due Date",
      "Status",
      "Created By",
      "Updated At",
      "Linked Ref",
      "Linked Label",
      "Subtasks JSON",
      "Activity Log",
    ],
  },
  standups: {
    tabName: "Daily Standups",
    idColumn: 1, // Standup ID
    headers: [
      "Standup ID",
      "Date",
      "Member Name",
      "Role",
      "Yesterday",
      "Today",
      "Blockers",
      "Submitted At",
    ],
  },
  partnerships: {
    tabName: "Partnerships Pipeline",
    idColumn: 1, // Partner ID
    headers: [
      "Partner ID",
      "Category",
      "Organization Name",
      "Location",
      "Contact Person",
      "Phone",
      "Email",
      "Stage",
      "Next Action Date",
      "Drives / Roles Count",
      "Owner",
      "Notes",
      "Updated At",
    ],
  },
  placements: {
    tabName: "Cohort Placements",
    idColumn: 1, // Record ID
    headers: [
      "Record ID",
      "Student Name",
      "Phone",
      "Email",
      "Cohort / Batch",
      "SSP Track",
      "Attendance %",
      "Progress %",
      "Resume Ready",
      "Interview Company",
      "Outcome",
      "Notes",
      "Updated By",
      "Updated At",
    ],
  },
  members: {
    tabName: "Team Members",
    idColumn: 1, // Member ID
    headers: [
      "Member ID",
      "Name",
      "Role",
      "Passcode",
      "Active",
      "Added By",
      "Updated At",
    ],
  },
  announcements: {
    tabName: "Team Announcements",
    idColumn: 1, // Announcement ID
    headers: [
      "Announcement ID",
      "Category",
      "Title",
      "Message",
      "Pinned",
      "Author",
      "Author Role",
      "Created At",
    ],
  },
  pushTokens: {
    tabName: "Push Tokens",
    idColumn: 1, // Token
    headers: [
      "Token",
      "Member Name",
      "Role",
      "Platform",
      "Device Name",
      "Updated At",
    ],
  },
};

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("IXHUB Setup")
    .addItem("Create / Format All Tables (Public + Team)", "setupTables")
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
 * Automatically creates and formats all 5 public enquiry tabs + 7 internal team tabs.
 */
function setupTables() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  var publicKeys = Object.keys(TABLE_SCHEMAS);
  for (var i = 0; i < publicKeys.length; i++) {
    var schema = TABLE_SCHEMAS[publicKeys[i]];
    ensureFormattedSheet_(ss, schema.tabName, schema.headers);
  }

  var teamKeys = Object.keys(TEAM_TABLE_SCHEMAS);
  for (var j = 0; j < teamKeys.length; j++) {
    var teamSchema = TEAM_TABLE_SCHEMAS[teamKeys[j]];
    ensureFormattedSheet_(ss, teamSchema.tabName, teamSchema.headers);
  }

  // Remove empty default Sheet1 if other tabs exist
  var defaultSheet = ss.getSheetByName("Sheet1");
  if (defaultSheet && ss.getSheets().length > 1) {
    var hasValues =
      defaultSheet.getLastRow() > 0 || defaultSheet.getLastColumn() > 0;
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
  var existingCols = Math.max(sheet.getLastColumn(), headers.length);
  var existingFirstRow = sheet.getRange(1, 1, 1, existingCols).getValues()[0];
  var isEmptyHeader = existingFirstRow.every(function (cell) {
    return String(cell).trim() === "";
  });

  if (isEmptyHeader) {
    headerRange.setValues([headers]);
  } else {
    // Append any newly introduced schema headers cleanly without altering existing columns
    var currentHeaders = existingFirstRow.map(function (c) {
      return String(c || "").trim();
    });
    var nextCol = sheet.getLastColumn() || currentHeaders.filter(Boolean).length;
    for (var h = 0; h < headers.length; h++) {
      if (currentHeaders.indexOf(headers[h]) === -1) {
        nextCol += 1;
        sheet.getRange(1, nextCol).setValue(headers[h]);
        currentHeaders.push(headers[h]);
      }
    }
    headerRange = sheet.getRange(1, 1, 1, Math.max(headers.length, nextCol));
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

function withWriteLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function doPost(e) {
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

    var action = String(payload.action || "submitEnquiry").trim();

    // Read-only actions run without holding the global write lock
    if (action === "teamBootstrap") {
      return handleTeamBootstrap_(payload);
    }
    if (action === "teamAuthVerify") {
      return handleTeamAuthVerify_(payload);
    }
    if (action === "teamGetMedia") {
      return handleTeamGetMedia_(payload);
    }
    if (action === "teamGetPushTokens") {
      return jsonResponse_({
        ok: true,
        tokens: readSheetRows_(
          SpreadsheetApp.getActiveSpreadsheet(),
          TEAM_TABLE_SCHEMAS.pushTokens.tabName,
          TEAM_TABLE_SCHEMAS.pushTokens.headers,
          300
        ),
      });
    }

    // Mutating actions acquire the script write lock
    if (action === "submitEnquiry") {
      return withWriteLock_(function () {
        return handleSubmitEnquiry_(props, payload);
      });
    }
    if (action === "sspOnboard") {
      return withWriteLock_(function () {
        return handleSspOnboard_(props, payload);
      });
    }
    if (action === "teamUpsert") {
      return withWriteLock_(function () {
        return handleTeamUpsert_(payload);
      });
    }
    if (action === "teamDelete") {
      return withWriteLock_(function () {
        return handleTeamDelete_(payload);
      });
    }

    return jsonResponse_({ ok: false, error: "Unsupported action: " + action });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : "Apps Script error",
    });
  }
}

function handleSubmitEnquiry_(props, payload) {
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
}

function readSheetRows_(ss, tabName, headers, maxRows) {
  var sheet = ss.getSheetByName(tabName);
  if (!sheet) return [];
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];

  var numCols = Math.max(headers.length, sheet.getLastColumn());
  var headerRow = sheet
    .getRange(1, 1, 1, numCols)
    .getValues()[0]
    .map(function (h, idx) {
      var trimmed = String(h || "").trim();
      return trimmed || headers[idx] || "";
    });

  var totalDataRows = lastRow - 1;
  var startRow = 2;
  var rowsToRead = totalDataRows;
  if (maxRows && maxRows > 0 && totalDataRows > maxRows) {
    startRow = lastRow - maxRows + 1;
    rowsToRead = maxRows;
  }

  var values = sheet.getRange(startRow, 1, rowsToRead, numCols).getValues();
  var records = [];

  for (var r = 0; r < values.length; r++) {
    var row = values[r];
    var isBlank = row.every(function (cell) {
      return String(cell).trim() === "";
    });
    if (isBlank) continue;

    var item = {};
    for (var c = 0; c < headerRow.length; c++) {
      var colName = headerRow[c];
      if (!colName) continue;
      var val = row[c];
      if (val instanceof Date) {
        item[colName] = val.toISOString();
      } else {
        item[colName] = val !== undefined && val !== null ? String(val) : "";
      }
    }
    records.push(item);
  }
  return records;
}

function handleTeamBootstrap_(payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var rowLimit =
    payload && Number(payload.limit) > 0 ? Math.min(Number(payload.limit), 2000) : 500;

  var enquiries = [];
  var publicKeys = Object.keys(TABLE_SCHEMAS);
  for (var i = 0; i < publicKeys.length; i++) {
    var typeKey = publicKeys[i];
    var schema = TABLE_SCHEMAS[typeKey];
    var rows = readSheetRows_(ss, schema.tabName, schema.headers, rowLimit);
    for (var j = 0; j < rows.length; j++) {
      rows[j]._enquiryKey = typeKey;
      enquiries.push(rows[j]);
    }
  }

  return jsonResponse_({
    ok: true,
    enquiries: enquiries,
    crmFollowups: readSheetRows_(
      ss,
      TEAM_TABLE_SCHEMAS.crm.tabName,
      TEAM_TABLE_SCHEMAS.crm.headers,
      rowLimit
    ),
    sspRecords: readSheetRows_(
      ss,
      TEAM_TABLE_SCHEMAS.ssp.tabName,
      TEAM_TABLE_SCHEMAS.ssp.headers,
      rowLimit
    ),
    tasks: readSheetRows_(
      ss,
      TEAM_TABLE_SCHEMAS.tasks.tabName,
      TEAM_TABLE_SCHEMAS.tasks.headers,
      rowLimit
    ),
    standups: readSheetRows_(
      ss,
      TEAM_TABLE_SCHEMAS.standups.tabName,
      TEAM_TABLE_SCHEMAS.standups.headers,
      rowLimit
    ),
    partnerships: readSheetRows_(
      ss,
      TEAM_TABLE_SCHEMAS.partnerships.tabName,
      TEAM_TABLE_SCHEMAS.partnerships.headers,
      rowLimit
    ),
    placements: readSheetRows_(
      ss,
      TEAM_TABLE_SCHEMAS.placements.tabName,
      TEAM_TABLE_SCHEMAS.placements.headers,
      rowLimit
    ),
    members: readSheetRows_(
      ss,
      TEAM_TABLE_SCHEMAS.members.tabName,
      TEAM_TABLE_SCHEMAS.members.headers,
      0
    ).map(function (m) {
      return {
        "Member ID": m["Member ID"],
        Name: m["Name"],
        Role: m["Role"],
        Active: m["Active"],
        "Added By": m["Added By"],
        "Updated At": m["Updated At"],
      };
    }),
    announcements: readSheetRows_(
      ss,
      TEAM_TABLE_SCHEMAS.announcements.tabName,
      TEAM_TABLE_SCHEMAS.announcements.headers,
      200
    ),
  });
}

function getOrCreateSspFolder_(props, referenceId) {
  var configuredId = (props.getProperty("SSP_DRIVE_FOLDER_ID") || "").trim();
  var rootFolder;
  if (configuredId) {
    rootFolder = DriveApp.getFolderById(configuredId);
  } else {
    var existingRoots = DriveApp.getFoldersByName("IXHUB Team Uploads");
    rootFolder = existingRoots.hasNext()
      ? existingRoots.next()
      : DriveApp.createFolder("IXHUB Team Uploads");
  }

  var sspFolders = rootFolder.getFoldersByName("SSP Onboarding");
  var sspFolder = sspFolders.hasNext()
    ? sspFolders.next()
    : rootFolder.createFolder("SSP Onboarding");

  var studentFolders = sspFolder.getFoldersByName(referenceId);
  return studentFolders.hasNext()
    ? studentFolders.next()
    : sspFolder.createFolder(referenceId);
}

function saveDataUrlToDrive_(folder, dataUrl, baseFileName) {
  if (!dataUrl || typeof dataUrl !== "string") return "";
  var match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return "";

  var mimeType = match[1];
  var base64Data = match[2];
  var ext = "bin";
  if (mimeType.indexOf("png") !== -1) ext = "png";
  else if (mimeType.indexOf("jpeg") !== -1 || mimeType.indexOf("jpg") !== -1)
    ext = "jpg";
  else if (mimeType.indexOf("webp") !== -1) ext = "webp";
  else if (mimeType.indexOf("pdf") !== -1) ext = "pdf";

  var bytes = Utilities.base64Decode(base64Data);
  var blob = Utilities.newBlob(bytes, mimeType, baseFileName + "." + ext);
  var file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  return file.getUrl();
}

function extractDriveFileId_(input) {
  var s = String(input || "").trim();
  if (!s) return "";
  var dMatch = s.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (dMatch) return dMatch[1];
  var idMatch = s.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch) return idMatch[1];
  if (/^[a-zA-Z0-9_-]{15,80}$/.test(s)) return s;
  return "";
}

function handleTeamGetMedia_(payload) {
  var fileId = extractDriveFileId_(payload && (payload.fileId || payload.url));
  if (!fileId) {
    return jsonResponse_({ ok: false, error: "Invalid Drive file identifier." });
  }

  try {
    var file = DriveApp.getFileById(fileId);
    var blob = file.getBlob();
    var bytes = blob.getBytes();
    if (bytes.length > 8 * 1024 * 1024) {
      return jsonResponse_({ ok: false, error: "File exceeds proxy size limit." });
    }
    return jsonResponse_({
      ok: true,
      fileId: fileId,
      fileName: file.getName(),
      mimeType: blob.getContentType() || "application/octet-stream",
      base64: Utilities.base64Encode(bytes),
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: "Unable to access Drive media." });
  }
}

function handleSspOnboard_(props, payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var schema = TEAM_TABLE_SCHEMAS.ssp;
  var sheet = ensureFormattedSheet_(ss, schema.tabName, schema.headers);

  var referenceId = String(payload.referenceId || "").trim();
  if (!referenceId) {
    return jsonResponse_({ ok: false, error: "Missing SSP referenceId" });
  }

  // Idempotency guard: prevent duplicate Drive uploads & duplicate rows on retry
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    var existingIds = sheet.getRange(2, schema.idColumn, lastRow - 1, 1).getValues();
    for (var idx = 0; idx < existingIds.length; idx++) {
      if (String(existingIds[idx][0]).trim() === referenceId) {
        var existingRow = sheet
          .getRange(idx + 2, 1, 1, schema.headers.length)
          .getValues()[0];
        return jsonResponse_({
          ok: true,
          stored: true,
          deduplicated: true,
          referenceId: referenceId,
          tabName: schema.tabName,
          mediaUrls: {
            photoUrl: String(existingRow[31] || ""),
            studentSignatureUrl: String(existingRow[32] || ""),
            guardianSignatureUrl: String(existingRow[33] || ""),
            documentUrl: String(existingRow[34] || ""),
          },
        });
      }
    }
  }

  var record = payload.record || {};
  var media = payload.media || {};
  var folder = getOrCreateSspFolder_(props, referenceId);

  var photoUrl = saveDataUrlToDrive_(
    folder,
    media.photoDataUrl,
    referenceId + "-photo"
  );
  var studentSigUrl = saveDataUrlToDrive_(
    folder,
    media.studentSignatureDataUrl,
    referenceId + "-student-signature"
  );
  var guardianSigUrl = saveDataUrlToDrive_(
    folder,
    media.guardianSignatureDataUrl,
    referenceId + "-guardian-signature"
  );
  var documentUrl = saveDataUrlToDrive_(
    folder,
    media.documentDataUrl,
    referenceId + "-document"
  );

  var row = [
    String(payload.timestampIso || new Date().toISOString()),
    referenceId,
    String(record.fullName || ""),
    String(record.dob || ""),
    String(record.gender || ""),
    String(record.bloodGroup || ""),
    String(record.phone || ""),
    String(record.whatsapp || ""),
    String(record.email || ""),
    String(record.currentCity || ""),
    String(record.permanentAddress || ""),
    String(record.pinCode || ""),
    String(record.aadhaarOrRegNo || ""),
    String(record.collegeOrSchool || ""),
    String(record.department || ""),
    String(record.yearOrBatch || ""),
    String(record.qualification || ""),
    String(record.sspTrack || ""),
    String(record.careerGoal || ""),
    String(record.ageGroup || ""),
    String(record.guardianName || ""),
    String(record.guardianRelation || ""),
    String(record.guardianPhone || ""),
    String(record.emergencyContact || ""),
    String(record.programFee || ""),
    String(record.discountOrScholarship || ""),
    String(record.amountPaid || ""),
    String(record.paymentMode || ""),
    String(record.transactionRef || ""),
    String(record.counselorName || ""),
    String(record.batchStartDate || ""),
    photoUrl,
    studentSigUrl,
    guardianSigUrl,
    documentUrl,
    record.declarationConsent ? "Yes" : "No",
    record.termsRefundConsent ? "Yes" : "No",
    String(record.onboardedBy || ""),
    String(record.nextDueDate || ""),
    String(record.onboardingNotes || ""),
    String(record.checklistJson || "{}"),
  ];

  sheet.appendRow(row);

  return jsonResponse_({
    ok: true,
    stored: true,
    referenceId: referenceId,
    tabName: schema.tabName,
    mediaUrls: {
      photoUrl: photoUrl,
      studentSignatureUrl: studentSigUrl,
      guardianSignatureUrl: guardianSigUrl,
      documentUrl: documentUrl,
    },
  });
}

function handleTeamUpsert_(payload) {
  var moduleKey = String(payload.module || "").trim();
  var schema = TEAM_TABLE_SCHEMAS[moduleKey];
  if (!schema || (moduleKey === "ssp" && !(payload && payload.fields))) {
    return jsonResponse_({ ok: false, error: "Unsupported teamUpsert module" });
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ensureFormattedSheet_(ss, schema.tabName, schema.headers);

  var totalCols = Math.max(schema.headers.length, sheet.getLastColumn());
  var liveHeaders = sheet
    .getRange(1, 1, 1, totalCols)
    .getValues()[0]
    .map(function (h, idx) {
      var trimmed = String(h || "").trim();
      return trimmed || schema.headers[idx] || "";
    });

  var idHeader = schema.headers[schema.idColumn - 1];
  var liveIdColIdx = liveHeaders.indexOf(idHeader);
  var idCol = liveIdColIdx >= 0 ? liveIdColIdx + 1 : schema.idColumn;

  // Prefer header-keyed `payload.fields` (resilient to sheet column additions/reordering)
  var fields =
    payload && payload.fields && typeof payload.fields === "object"
      ? payload.fields
      : null;

  var recordId = "";
  if (fields) {
    recordId = String(fields[idHeader] || "").trim();
  } else {
    var legacyRow = Array.isArray(payload.row) ? payload.row : [];
    if (legacyRow.length !== schema.headers.length) {
      return jsonResponse_({
        ok: false,
        error: "Row column count mismatch for " + schema.tabName,
      });
    }
    fields = {};
    for (var k = 0; k < schema.headers.length; k++) {
      fields[schema.headers[k]] = legacyRow[k];
    }
    recordId = String(fields[idHeader] || "").trim();
  }

  if (!recordId) {
    return jsonResponse_({ ok: false, error: "Missing record ID" });
  }

  var lastRow = sheet.getLastRow();
  var updated = false;
  if (lastRow > 1) {
    var idValues = sheet.getRange(2, idCol, lastRow - 1, 1).getValues();
    for (var i = 0; i < idValues.length; i++) {
      if (String(idValues[i][0]).trim() === recordId) {
        var existingRow = sheet.getRange(i + 2, 1, 1, totalCols).getValues()[0];
        for (var col = 0; col < liveHeaders.length; col++) {
          var headerName = liveHeaders[col];
          if (headerName && Object.prototype.hasOwnProperty.call(fields, headerName)) {
            existingRow[col] = fields[headerName];
          }
        }
        sheet.getRange(i + 2, 1, 1, totalCols).setValues([existingRow]);
        updated = true;
        break;
      }
    }
  }

  if (!updated) {
    var newRow = [];
    for (var c = 0; c < liveHeaders.length; c++) {
      var hName = liveHeaders[c];
      newRow.push(
        hName && Object.prototype.hasOwnProperty.call(fields, hName)
          ? fields[hName]
          : ""
      );
    }
    sheet.appendRow(newRow);
  }

  return jsonResponse_({
    ok: true,
    stored: true,
    updated: updated,
    tabName: schema.tabName,
    recordId: recordId,
  });
}

function handleTeamDelete_(payload) {
  var moduleKey = String(payload.module || "").trim();
  var schema = TEAM_TABLE_SCHEMAS[moduleKey];
  if (!schema || moduleKey === "ssp") {
    return jsonResponse_({ ok: false, error: "Unsupported teamDelete module" });
  }

  var recordId = String(payload.recordId || "").trim();
  if (!recordId) {
    return jsonResponse_({ ok: false, error: "Missing recordId" });
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(schema.tabName);
  if (!sheet) {
    return jsonResponse_({ ok: true, deleted: false });
  }

  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return jsonResponse_({ ok: true, deleted: false });
  }

  var idCol = schema.idColumn;
  var idValues = sheet.getRange(2, idCol, lastRow - 1, 1).getValues();
  for (var i = idValues.length - 1; i >= 0; i--) {
    if (String(idValues[i][0]).trim() === recordId) {
      sheet.deleteRow(i + 2);
      return jsonResponse_({ ok: true, deleted: true, recordId: recordId });
    }
  }

  return jsonResponse_({ ok: true, deleted: false });
}

function sha256Hex_(text) {
  var raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    text,
    Utilities.Charset.UTF_8
  );
  return raw
    .map(function (b) {
      var v = (b < 0 ? b + 256 : b).toString(16);
      return v.length === 1 ? "0" + v : v;
    })
    .join("");
}

function timingSafeHexEqual_(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function verifyPasscodeDigest_(stored, input) {
  var saved = String(stored || "").trim();
  var candidate = String(input || "").trim();
  if (!saved || !candidate) return false;

  if (saved.indexOf("sha256$") === 0) {
    var parts = saved.split("$");
    if (parts.length !== 3) return false;
    var salt = parts[1];
    var expectedHex = parts[2];
    var actualHex = sha256Hex_(salt + ":" + candidate);
    return timingSafeHexEqual_(actualHex, expectedHex);
  }

  // Backwards-compatible comparison for legacy unhashed rows
  return timingSafeHexEqual_(saved, candidate);
}

function handleTeamAuthVerify_(payload) {
  var nameInput = String(payload.name || "")
    .trim()
    .toLowerCase();
  var passcodeInput = String(payload.passcode || "").trim();
  if (!passcodeInput) {
    return jsonResponse_({ ok: true, matched: false });
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var rows = readSheetRows_(
    ss,
    TEAM_TABLE_SCHEMAS.members.tabName,
    TEAM_TABLE_SCHEMAS.members.headers,
    0
  );

  for (var i = 0; i < rows.length; i++) {
    var m = rows[i];
    var isActive = String(m["Active"] || "").toLowerCase() !== "false";
    if (!isActive) continue;

    var sheetName = String(m["Name"] || "")
      .trim()
      .toLowerCase();
    var sheetPass = String(m["Passcode"] || "").trim();
    if (!sheetPass) continue;

    var nameMatches = !nameInput || sheetName === nameInput;
    if (nameMatches && verifyPasscodeDigest_(sheetPass, passcodeInput)) {
      return jsonResponse_({
        ok: true,
        matched: true,
        member: {
          memberId: m["Member ID"],
          name: m["Name"],
          role: m["Role"] || "Ops",
        },
      });
    }
  }

  return jsonResponse_({ ok: true, matched: false });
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
      "<tr>" +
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
