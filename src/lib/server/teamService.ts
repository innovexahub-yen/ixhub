import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { getAppsScriptConfig, submitToAppsScript } from "./appsScript.ts";
import {
  getFirebaseMessagingConfig,
  sendFcmWorkspacePush,
  type PushSoundKind,
  type PushTargetTab,
} from "./fcmPush.ts";
import { hashPasscode, verifyPasscodeHash } from "./teamAuth.ts";
import type { ValidatedEnquiry } from "../validation/enquiries.ts";
import type {
  AnnouncementCategory,
  CohortPlacementInput,
  CrmFollowupInput,
  CrmStatus,
  CrmWalkinInput,
  DailyStandupInput,
  PartnerCategory,
  PartnershipInput,
  PartnerStage,
  PlacementOutcome,
  PushTokenInput,
  SspChecklistState,
  SspOnboardingInput,
  SspUpdateInput,
  TaskActivityInput,
  TaskPriority,
  TaskStatus,
  TaskSubtaskInput,
  TeamAnnouncementInput,
  TeamMemberInput,
  TeamRole,
  TeamTaskInput,
} from "../validation/team.ts";

export const DEFAULT_SSP_CHECKLIST: SspChecklistState = {
  docsVerified: false,
  feeSettled: false,
  groupAdded: false,
  lmsSetup: false,
  kickoffDone: false,
};

function parseChecklistJson(raw: unknown): SspChecklistState {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    return {
      docsVerified: Boolean(obj.docsVerified),
      feeSettled: Boolean(obj.feeSettled),
      groupAdded: Boolean(obj.groupAdded),
      lmsSetup: Boolean(obj.lmsSetup),
      kickoffDone: Boolean(obj.kickoffDone),
    };
  }
  if (typeof raw === "string" && raw.trim()) {
    try {
      return parseChecklistJson(JSON.parse(raw));
    } catch {
      return { ...DEFAULT_SSP_CHECKLIST };
    }
  }
  return { ...DEFAULT_SSP_CHECKLIST };
}

function parseJsonArray<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

export interface EnquiryCrmRecord {
  referenceId: string;
  enquiryType: string;
  timestamp: string;
  primaryName: string;
  organization: string;
  email: string;
  phone: string;
  summary: string;
  sourcePage: string;
  resumeRef: string;
  rawFields: Record<string, string>;
  // CRM operational fields
  status: CrmStatus;
  assignedTo: string;
  followUpDate: string;
  callNotes: string;
  updatedBy: string;
  updatedAt: string;
}

export interface SspRecord {
  timestamp: string;
  referenceId: string;
  fullName: string;
  dob: string;
  gender: string;
  bloodGroup: string;
  phone: string;
  whatsapp: string;
  email: string;
  currentCity: string;
  permanentAddress: string;
  pinCode: string;
  aadhaarOrRegNo: string;
  collegeOrSchool: string;
  department: string;
  yearOrBatch: string;
  qualification: string;
  sspTrack: string;
  careerGoal: string;
  ageGroup: string;
  guardianName: string;
  guardianRelation: string;
  guardianPhone: string;
  emergencyContact: string;
  programFee: string;
  discountOrScholarship: string;
  amountPaid: string;
  paymentMode: string;
  transactionRef: string;
  counselorName: string;
  batchStartDate: string;
  photoUrl: string;
  studentSignatureUrl: string;
  guardianSignatureUrl: string;
  documentUrl: string;
  onboardedBy: string;
  nextDueDate: string;
  onboardingNotes: string;
  checklist: SspChecklistState;
}

export interface TeamTaskRecord {
  taskId: string;
  title: string;
  description: string;
  assignee: string;
  priority: TaskPriority;
  dueDate: string;
  status: TaskStatus;
  createdBy: string;
  updatedAt: string;
  linkedRef: string;
  linkedLabel: string;
  subtasks: TaskSubtaskInput[];
  activityLog: TaskActivityInput[];
}

export interface StandupRecord {
  standupId: string;
  date: string;
  memberName: string;
  role: TeamRole;
  yesterday: string;
  today: string;
  blockers: string;
  submittedAt: string;
}

export interface PartnershipRecord {
  partnerId: string;
  category: PartnerCategory;
  organizationName: string;
  location: string;
  contactPerson: string;
  phone: string;
  email: string;
  stage: PartnerStage;
  nextActionDate: string;
  drivesOrRolesCount: string;
  owner: string;
  notes: string;
  updatedAt: string;
}

export interface PlacementRecord {
  recordId: string;
  studentName: string;
  phone: string;
  email: string;
  cohortBatch: string;
  sspTrack: string;
  attendancePct: number;
  progressPct: number;
  resumeReady: "Yes" | "No";
  interviewCompany: string;
  outcome: PlacementOutcome;
  notes: string;
  updatedBy: string;
  updatedAt: string;
}

export interface TeamMemberRecord {
  memberId: string;
  name: string;
  role: TeamRole;
  active: boolean;
  addedBy: string;
  updatedAt: string;
}

export interface TeamAnnouncementRecord {
  announcementId: string;
  category: AnnouncementCategory;
  title: string;
  message: string;
  pinned: boolean;
  author: string;
  authorRole: TeamRole;
  createdAt: string;
}

export interface TeamWorkspaceData {
  storageMode: "apps_script" | "local_dev";
  enquiries: EnquiryCrmRecord[];
  sspRecords: SspRecord[];
  tasks: TeamTaskRecord[];
  standups: StandupRecord[];
  partnerships: PartnershipRecord[];
  placements: PlacementRecord[];
  members: TeamMemberRecord[];
  announcements: TeamAnnouncementRecord[];
}

const LOCAL_TEAM_DIR = path.join(process.cwd(), ".local_team");
const LOCAL_WORKSPACE_FILE = path.join(LOCAL_TEAM_DIR, "workspace.json");
const LOCAL_ENQUIRIES_FILE = path.join(
  process.cwd(),
  ".local_enquiries",
  "submissions.ndjson"
);

interface PushTokenRecord {
  token: string;
  memberName: string;
  role: TeamRole;
  platform: "android" | "ios" | "web";
  deviceName: string;
  updatedAt: string;
}

interface LocalDevStore {
  crmFollowups: Array<{
    referenceId: string;
    enquiryType: string;
    status: CrmStatus;
    assignedTo: string;
    followUpDate: string;
    callNotes: string;
    updatedBy: string;
    updatedAt: string;
  }>;
  sspRecords: SspRecord[];
  tasks: TeamTaskRecord[];
  standups: StandupRecord[];
  partnerships: PartnershipRecord[];
  placements: PlacementRecord[];
  members: Array<TeamMemberRecord & { passcode: string }>;
  announcements: TeamAnnouncementRecord[];
  pushTokens?: PushTokenRecord[];
}

const EMPTY_LOCAL_STORE: LocalDevStore = {
  crmFollowups: [],
  sspRecords: [],
  tasks: [],
  standups: [],
  partnerships: [],
  placements: [],
  members: [],
  announcements: [],
  pushTokens: [],
};

function canUseLocalFallback(): boolean {
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.ALLOW_UNCONFIGURED_LEAD_FALLBACK === "true"
  );
}

async function readLocalStore(): Promise<LocalDevStore> {
  try {
    const raw = await fs.readFile(LOCAL_WORKSPACE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDevStore>;
    return {
      crmFollowups: Array.isArray(parsed.crmFollowups) ? parsed.crmFollowups : [],
      sspRecords: Array.isArray(parsed.sspRecords) ? parsed.sspRecords : [],
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      standups: Array.isArray(parsed.standups) ? parsed.standups : [],
      partnerships: Array.isArray(parsed.partnerships) ? parsed.partnerships : [],
      placements: Array.isArray(parsed.placements) ? parsed.placements : [],
      members: Array.isArray(parsed.members) ? parsed.members : [],
      announcements: Array.isArray(parsed.announcements) ? parsed.announcements : [],
      pushTokens: Array.isArray(parsed.pushTokens) ? parsed.pushTokens : [],
    };
  } catch {
    return structuredClone(EMPTY_LOCAL_STORE);
  }
}

async function writeLocalStore(store: LocalDevStore): Promise<void> {
  await fs.mkdir(LOCAL_TEAM_DIR, { recursive: true, mode: 0o700 });
  await fs.writeFile(LOCAL_WORKSPACE_FILE, JSON.stringify(store, null, 2), {
    mode: 0o600,
  });
}

async function readLocalEnquirySubmissions(): Promise<
  Array<Record<string, string>>
> {
  try {
    const content = await fs.readFile(LOCAL_ENQUIRIES_FILE, "utf8");
    const lines = content
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const out: Array<Record<string, string>> = [];
    for (const line of lines) {
      try {
        const parsed = JSON.parse(line) as {
          referenceId?: string;
          timestampIso?: string;
          enquiryType?: string;
          resumeReference?: string;
          sourcePage?: string;
          enquiry?: Record<string, unknown>;
        };
        const e = parsed.enquiry || {};
        out.push({
          Timestamp: parsed.timestampIso || "",
          "Reference ID": parsed.referenceId || "",
          "Enquiry Type": parsed.enquiryType || "",
          "Full Name": String(e.fullName || e.contactPerson || ""),
          "Contact Person": String(e.contactPerson || ""),
          "Institution Name": String(e.institutionName || ""),
          "Company Name": String(e.companyName || ""),
          "College / Org": String(e.organization || e.college || ""),
          Email: String(e.email || ""),
          "Official Email": String(e.email || ""),
          "Work Email": String(e.email || ""),
          Phone: String(e.phone || ""),
          "Program Interested": String(
            e.programInterested ||
              e.internshipInterest ||
              e.hiringRequirements ||
              e.audienceRole ||
              ""
          ),
          Message: String(e.message || ""),
          "Source Page": String(parsed.sourcePage || e.sourcePage || ""),
          "Resume Ref": String(parsed.resumeReference || ""),
          _enquiryKey: String(parsed.enquiryType || "general"),
        });
      } catch {
        // skip malformed line
      }
    }
    return out;
  } catch {
    return [];
  }
}

async function callAppsScript<T>(
  action: string,
  payload: Record<string, unknown> = {}
): Promise<T> {
  const config = getAppsScriptConfig();
  if (!config) {
    throw new Error("GOOGLE_APPS_SCRIPT_URL is not configured.");
  }

  const response = await fetch(config.webAppUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    redirect: "follow",
    cache: "no-store",
    body: JSON.stringify({
      secret: config.secret,
      action,
      ...payload,
    }),
  });

  if (!response.ok) {
    throw new Error(`Apps Script HTTP error (${response.status})`);
  }

  const json = (await response.json().catch(() => null)) as
    | (T & { ok?: boolean; error?: string })
    | null;

  if (!json || !json.ok) {
    throw new Error(json?.error || "Apps Script returned an invalid response.");
  }

  return json;
}

function normalizeEnquiryRow(
  row: Record<string, string>,
  followupMap: Map<string, Record<string, string>>
): EnquiryCrmRecord {
  const referenceId = row["Reference ID"] || "";
  const enquiryType = row._enquiryKey || row["Enquiry Type"] || "general";
  const fu = followupMap.get(referenceId) || {};

  const primaryName =
    row["Full Name"] ||
    row["Contact Person"] ||
    row["Institution Name"] ||
    row["Company Name"] ||
    "Enquiry";
  const organization =
    row["Institution Name"] ||
    row["Company Name"] ||
    row["College / Org"] ||
    row["College"] ||
    "";
  const email =
    row["Email"] || row["Official Email"] || row["Work Email"] || "";
  const summary =
    row["Program Interested"] ||
    row["Internship Pathway"] ||
    row["Partnership Requirements"] ||
    row["Hiring Requirement"] ||
    row["Audience Role"] ||
    row["Message"] ||
    "";

  const statusRaw = fu["Status"] || fu.status || "New";
  const validStatuses = new Set<CrmStatus>([
    "New",
    "Contacted",
    "Qualified",
    "Enrolled",
    "Closed",
  ]);
  const status: CrmStatus = validStatuses.has(statusRaw as CrmStatus)
    ? (statusRaw as CrmStatus)
    : "New";

  return {
    referenceId,
    enquiryType,
    timestamp: row["Timestamp"] || "",
    primaryName,
    organization,
    email,
    phone: row["Phone"] || "",
    summary,
    sourcePage: row["Source Page"] || "",
    resumeRef: row["Resume Ref"] || "",
    rawFields: row,
    status,
    assignedTo: fu["Assigned To"] || fu.assignedTo || "",
    followUpDate: fu["Follow-up Date"] || fu.followUpDate || "",
    callNotes: fu["Call Notes"] || fu.callNotes || "",
    updatedBy: fu["Updated By"] || fu.updatedBy || "",
    updatedAt: fu["Updated At"] || fu.updatedAt || "",
  };
}

export async function verifySheetTeamMember(input: {
  name: string;
  passcode: string;
}): Promise<{ name: string; role: TeamRole } | null> {
  const config = getAppsScriptConfig();
  if (config) {
    try {
      const res = await callAppsScript<{
        matched?: boolean;
        member?: { name: string; role: TeamRole };
      }>("teamAuthVerify", {
        name: input.name,
        passcode: input.passcode,
      });
      if (res.matched && res.member) {
        return res.member;
      }
      return null;
    } catch {
      return null;
    }
  }

  if (canUseLocalFallback()) {
    const store = await readLocalStore();
    const targetName = input.name.trim().toLowerCase();
    const found = store.members.find(
      (m) =>
        m.active &&
        m.name.trim().toLowerCase() === targetName &&
        verifyPasscodeHash(m.passcode, input.passcode)
    );
    if (found) {
      return { name: found.name, role: found.role };
    }
  }

  return null;
}

export async function fetchTeamWorkspace(): Promise<TeamWorkspaceData> {
  const config = getAppsScriptConfig();
  if (config) {
    const data = await callAppsScript<{
      enquiries: Array<Record<string, string>>;
      crmFollowups: Array<Record<string, string>>;
      sspRecords: Array<Record<string, string>>;
      tasks: Array<Record<string, string>>;
      standups: Array<Record<string, string>>;
      partnerships: Array<Record<string, string>>;
      placements: Array<Record<string, string>>;
      members: Array<Record<string, string>>;
      announcements?: Array<Record<string, string>>;
    }>("teamBootstrap", { limit: 500 });

    const followupMap = new Map<string, Record<string, string>>();
    for (const fu of data.crmFollowups || []) {
      if (fu["Reference ID"]) {
        followupMap.set(fu["Reference ID"], fu);
      }
    }

    const enquiries = (data.enquiries || [])
      .map((row) => normalizeEnquiryRow(row, followupMap))
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

    const sspRecords: SspRecord[] = (data.sspRecords || [])
      .map((r) => ({
        timestamp: r["Timestamp"] || "",
        referenceId: r["Reference ID"] || "",
        fullName: r["Full Name"] || "",
        dob: r["DOB"] || "",
        gender: r["Gender"] || "",
        bloodGroup: r["Blood Group"] || "",
        phone: r["Phone"] || "",
        whatsapp: r["WhatsApp"] || "",
        email: r["Email"] || "",
        currentCity: r["Current City"] || "",
        permanentAddress: r["Permanent Address"] || "",
        pinCode: r["Pin Code"] || "",
        aadhaarOrRegNo: r["Aadhaar Last4 / Reg No"] || "",
        collegeOrSchool: r["College / School"] || "",
        department: r["Department"] || "",
        yearOrBatch: r["Year / Batch"] || "",
        qualification: r["Qualification"] || "",
        sspTrack: r["SSP Track"] || "",
        careerGoal: r["Career Goal"] || "",
        ageGroup: r["Age Group"] || "adult_18_plus",
        guardianName: r["Guardian Name"] || "",
        guardianRelation: r["Guardian Relation"] || "",
        guardianPhone: r["Guardian Phone"] || "",
        emergencyContact: r["Emergency Contact"] || "",
        programFee: r["Program Fee"] || "",
        discountOrScholarship: r["Discount / Scholarship"] || "",
        amountPaid: r["Amount Paid"] || "",
        paymentMode: r["Payment Mode"] || "",
        transactionRef: r["Transaction Ref"] || "",
        counselorName: r["Counselor Name"] || "",
        batchStartDate: r["Batch Start Date"] || "",
        photoUrl: r["Photo Drive URL"] || "",
        studentSignatureUrl: r["Student Signature URL"] || "",
        guardianSignatureUrl: r["Guardian Signature URL"] || "",
        documentUrl: r["Document Drive URL"] || "",
        onboardedBy: r["Onboarded By"] || "",
        nextDueDate: r["Next Due Date"] || "",
        onboardingNotes: r["Onboarding Notes"] || "",
        checklist: parseChecklistJson(r["Checklist JSON"]),
      }))
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

    const tasks: TeamTaskRecord[] = (data.tasks || []).map((t) => ({
      taskId: t["Task ID"] || "",
      title: t["Title"] || "",
      description: t["Description"] || "",
      assignee: t["Assignee"] || "",
      priority: (t["Priority"] as TaskPriority) || "Medium",
      dueDate: t["Due Date"] || "",
      status: (t["Status"] as TaskStatus) || "Todo",
      createdBy: t["Created By"] || "",
      updatedAt: t["Updated At"] || "",
      linkedRef: t["Linked Ref"] || "",
      linkedLabel: t["Linked Label"] || "",
      subtasks: parseJsonArray<TaskSubtaskInput>(t["Subtasks JSON"]),
      activityLog: parseJsonArray<TaskActivityInput>(t["Activity Log"]),
    }));

    const standups: StandupRecord[] = (data.standups || [])
      .map((s) => ({
        standupId: s["Standup ID"] || "",
        date: s["Date"] || "",
        memberName: s["Member Name"] || "",
        role: (s["Role"] as TeamRole) || "Ops",
        yesterday: s["Yesterday"] || "",
        today: s["Today"] || "",
        blockers: s["Blockers"] || "",
        submittedAt: s["Submitted At"] || "",
      }))
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

    const partnerships: PartnershipRecord[] = (data.partnerships || []).map(
      (p) => ({
        partnerId: p["Partner ID"] || "",
        category: (p["Category"] as PartnerCategory) || "College",
        organizationName: p["Organization Name"] || "",
        location: p["Location"] || "",
        contactPerson: p["Contact Person"] || "",
        phone: p["Phone"] || "",
        email: p["Email"] || "",
        stage: (p["Stage"] as PartnerStage) || "Outreach",
        nextActionDate: p["Next Action Date"] || "",
        drivesOrRolesCount: p["Drives / Roles Count"] || "0",
        owner: p["Owner"] || "",
        notes: p["Notes"] || "",
        updatedAt: p["Updated At"] || "",
      })
    );

    const placements: PlacementRecord[] = (data.placements || []).map((p) => ({
      recordId: p["Record ID"] || "",
      studentName: p["Student Name"] || "",
      phone: p["Phone"] || "",
      email: p["Email"] || "",
      cohortBatch: p["Cohort / Batch"] || "",
      sspTrack: p["SSP Track"] || "",
      attendancePct: Number(p["Attendance %"] || 0),
      progressPct: Number(p["Progress %"] || 0),
      resumeReady: p["Resume Ready"] === "Yes" ? "Yes" : "No",
      interviewCompany: p["Interview Company"] || "",
      outcome: (p["Outcome"] as PlacementOutcome) || "In Training",
      notes: p["Notes"] || "",
      updatedBy: p["Updated By"] || "",
      updatedAt: p["Updated At"] || "",
    }));

    const members: TeamMemberRecord[] = (data.members || []).map((m) => ({
      memberId: m["Member ID"] || "",
      name: m["Name"] || "",
      role: (m["Role"] as TeamRole) || "Ops",
      active: String(m["Active"]).toLowerCase() !== "false",
      addedBy: m["Added By"] || "",
      updatedAt: m["Updated At"] || "",
    }));

    const announcements: TeamAnnouncementRecord[] = (data.announcements || [])
      .map((a) => ({
        announcementId: a["Announcement ID"] || "",
        category:
          (a["Category"] as AnnouncementCategory) || "Announcement",
        title: a["Title"] || "",
        message: a["Message"] || "",
        pinned: String(a["Pinned"]).toLowerCase() === "true",
        author: a["Author"] || "",
        authorRole: (a["Author Role"] as TeamRole) || "Ops",
        createdAt: a["Created At"] || "",
      }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return {
      storageMode: "apps_script",
      enquiries,
      sspRecords,
      tasks,
      standups,
      partnerships,
      placements,
      members,
      announcements,
    };
  }

  if (!canUseLocalFallback()) {
    throw new Error(
      "GOOGLE_APPS_SCRIPT_URL must be configured to run the Team App in production."
    );
  }

  const [store, localEnquiries] = await Promise.all([
    readLocalStore(),
    readLocalEnquirySubmissions(),
  ]);

  const followupMap = new Map<string, Record<string, string>>();
  for (const fu of store.crmFollowups) {
    followupMap.set(fu.referenceId, {
      status: fu.status,
      assignedTo: fu.assignedTo,
      followUpDate: fu.followUpDate,
      callNotes: fu.callNotes,
      updatedBy: fu.updatedBy,
      updatedAt: fu.updatedAt,
    });
  }

  const enquiries = localEnquiries
    .map((row) => normalizeEnquiryRow(row, followupMap))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  return {
    storageMode: "local_dev",
    enquiries,
    sspRecords: store.sspRecords.map((r) => ({
      ...r,
      nextDueDate: r.nextDueDate || "",
      onboardingNotes: r.onboardingNotes || "",
      checklist: parseChecklistJson(r.checklist),
    })),
    tasks: store.tasks.map((t) => ({
      ...t,
      linkedRef: t.linkedRef || "",
      linkedLabel: t.linkedLabel || "",
      subtasks: Array.isArray(t.subtasks) ? t.subtasks : [],
      activityLog: Array.isArray(t.activityLog) ? t.activityLog : [],
    })),
    standups: store.standups,
    partnerships: store.partnerships,
    placements: store.placements,
    members: store.members.map((m) => ({
      memberId: m.memberId,
      name: m.name,
      role: m.role,
      active: m.active,
      addedBy: m.addedBy,
      updatedAt: m.updatedAt,
    })),
    announcements: [...store.announcements].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    ),
  };
}

function generateId(prefix: string): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${datePart}-${rand}`;
}

export async function createSspOnboarding(
  input: SspOnboardingInput,
  actorName: string
): Promise<{
  referenceId: string;
  storageMode: "apps_script" | "local_dev";
  record: SspRecord;
}> {
  const referenceId = generateId("SSP");
  const timestampIso = new Date().toISOString();
  const config = getAppsScriptConfig();

  if (config) {
    const res = await callAppsScript<{
      referenceId: string;
      mediaUrls?: {
        photoUrl?: string;
        studentSignatureUrl?: string;
        guardianSignatureUrl?: string;
        documentUrl?: string;
      };
    }>("sspOnboard", {
      referenceId,
      timestampIso,
      record: {
        ...input,
        photoDataUrl: undefined,
        studentSignatureDataUrl: undefined,
        guardianSignatureDataUrl: undefined,
        documentDataUrl: undefined,
        onboardedBy: actorName,
      },
      media: {
        photoDataUrl: input.photoDataUrl,
        studentSignatureDataUrl: input.studentSignatureDataUrl,
        guardianSignatureDataUrl: input.guardianSignatureDataUrl,
        documentDataUrl: input.documentDataUrl,
      },
    });

    const record: SspRecord = {
      timestamp: timestampIso,
      referenceId: res.referenceId || referenceId,
      fullName: input.fullName,
      dob: input.dob,
      gender: input.gender,
      bloodGroup: input.bloodGroup,
      phone: input.phone,
      whatsapp: input.whatsapp,
      email: input.email,
      currentCity: input.currentCity,
      permanentAddress: input.permanentAddress,
      pinCode: input.pinCode,
      aadhaarOrRegNo: input.aadhaarOrRegNo,
      collegeOrSchool: input.collegeOrSchool,
      department: input.department,
      yearOrBatch: input.yearOrBatch,
      qualification: input.qualification,
      sspTrack: input.sspTrack,
      careerGoal: input.careerGoal,
      ageGroup: input.ageGroup,
      guardianName: input.guardianName,
      guardianRelation: input.guardianRelation,
      guardianPhone: input.guardianPhone,
      emergencyContact: input.emergencyContact,
      programFee: input.programFee,
      discountOrScholarship: input.discountOrScholarship,
      amountPaid: input.amountPaid,
      paymentMode: input.paymentMode,
      transactionRef: input.transactionRef,
      counselorName: input.counselorName,
      batchStartDate: input.batchStartDate,
      photoUrl: res.mediaUrls?.photoUrl || "",
      studentSignatureUrl: res.mediaUrls?.studentSignatureUrl || "",
      guardianSignatureUrl: res.mediaUrls?.guardianSignatureUrl || "",
      documentUrl: res.mediaUrls?.documentUrl || "",
      onboardedBy: actorName,
      nextDueDate: "",
      onboardingNotes: "",
      checklist: { ...DEFAULT_SSP_CHECKLIST },
    };

    await notifyWorkspacePush({
      title: `New SSP Admission: ${record.fullName}`,
      body: `${record.sspTrack} · Paid ₹${record.amountPaid || "0"} (by ${actorName})`,
      soundKind: "update",
      targetTab: "ssp",
      refId: referenceId,
    });
    return { referenceId, storageMode: "apps_script", record };
  }

  if (!canUseLocalFallback()) {
    throw new Error("GOOGLE_APPS_SCRIPT_URL is required in production.");
  }

  const store = await readLocalStore();
  const record: SspRecord = {
    timestamp: timestampIso,
    referenceId,
    fullName: input.fullName,
    dob: input.dob,
    gender: input.gender,
    bloodGroup: input.bloodGroup,
    phone: input.phone,
    whatsapp: input.whatsapp,
    email: input.email,
    currentCity: input.currentCity,
    permanentAddress: input.permanentAddress,
    pinCode: input.pinCode,
    aadhaarOrRegNo: input.aadhaarOrRegNo,
    collegeOrSchool: input.collegeOrSchool,
    department: input.department,
    yearOrBatch: input.yearOrBatch,
    qualification: input.qualification,
    sspTrack: input.sspTrack,
    careerGoal: input.careerGoal,
    ageGroup: input.ageGroup,
    guardianName: input.guardianName,
    guardianRelation: input.guardianRelation,
    guardianPhone: input.guardianPhone,
    emergencyContact: input.emergencyContact,
    programFee: input.programFee,
    discountOrScholarship: input.discountOrScholarship,
    amountPaid: input.amountPaid,
    paymentMode: input.paymentMode,
    transactionRef: input.transactionRef,
    counselorName: input.counselorName,
    batchStartDate: input.batchStartDate,
    photoUrl: input.photoDataUrl,
    studentSignatureUrl: input.studentSignatureDataUrl,
    guardianSignatureUrl: input.guardianSignatureDataUrl || "",
    documentUrl: input.documentDataUrl ? `local://${input.documentName || "doc"}` : "",
    onboardedBy: actorName,
    nextDueDate: "",
    onboardingNotes: "",
    checklist: { ...DEFAULT_SSP_CHECKLIST },
  };

  store.sspRecords.unshift(record);
  await writeLocalStore(store);

  return { referenceId, storageMode: "local_dev", record };
}

export async function updateSspRecord(
  input: SspUpdateInput,
  actorName: string
): Promise<{ referenceId: string; updatedAt: string; checklist?: SspChecklistState }> {
  const updatedAt = new Date().toISOString();
  const config = getAppsScriptConfig();

  if (config) {
    const fields: Record<string, string> = {
      "Reference ID": input.referenceId,
    };
    if (input.sspTrack !== undefined) fields["SSP Track"] = input.sspTrack;
    if (input.programFee !== undefined) fields["Program Fee"] = input.programFee;
    if (input.discountOrScholarship !== undefined) {
      fields["Discount / Scholarship"] = input.discountOrScholarship;
    }
    if (input.amountPaid !== undefined) fields["Amount Paid"] = input.amountPaid;
    if (input.paymentMode !== undefined) fields["Payment Mode"] = input.paymentMode;
    if (input.transactionRef !== undefined) fields["Transaction Ref"] = input.transactionRef;
    if (input.counselorName !== undefined) fields["Counselor Name"] = input.counselorName;
    if (input.batchStartDate !== undefined) fields["Batch Start Date"] = input.batchStartDate;
    if (input.nextDueDate !== undefined) fields["Next Due Date"] = input.nextDueDate;
    if (input.onboardingNotes !== undefined) {
      fields["Onboarding Notes"] = input.onboardingNotes;
    }
    if (input.checklist !== undefined) {
      const mergedChecklist = { ...DEFAULT_SSP_CHECKLIST, ...input.checklist };
      fields["Checklist JSON"] = JSON.stringify(mergedChecklist);
    }

    await callAppsScript("teamUpsert", {
      module: "ssp",
      fields,
    });
    await notifyWorkspacePush({
      title: `SSP Updated: ${input.referenceId}`,
      body: `Updated by ${actorName}${input.amountPaid ? ` · Paid ₹${input.amountPaid}` : ""}`,
      soundKind: "update",
      targetTab: "ssp",
      refId: input.referenceId,
    });
    return {
      referenceId: input.referenceId,
      updatedAt,
      checklist: input.checklist
        ? { ...DEFAULT_SSP_CHECKLIST, ...input.checklist }
        : undefined,
    };
  }

  if (!canUseLocalFallback()) {
    throw new Error("GOOGLE_APPS_SCRIPT_URL is required in production.");
  }

  const store = await readLocalStore();
  const idx = store.sspRecords.findIndex(
    (r) => r.referenceId === input.referenceId
  );
  if (idx < 0) {
    throw new Error("SSP record not found.");
  }

  const current = store.sspRecords[idx];
  const mergedChecklist: SspChecklistState = {
    ...DEFAULT_SSP_CHECKLIST,
    ...(current.checklist || {}),
    ...(input.checklist || {}),
  };

  store.sspRecords[idx] = {
    ...current,
    sspTrack: input.sspTrack ?? current.sspTrack,
    programFee: input.programFee ?? current.programFee,
    discountOrScholarship: input.discountOrScholarship ?? current.discountOrScholarship,
    amountPaid: input.amountPaid ?? current.amountPaid,
    paymentMode: input.paymentMode ?? current.paymentMode,
    transactionRef: input.transactionRef ?? current.transactionRef,
    counselorName: input.counselorName ?? current.counselorName,
    batchStartDate: input.batchStartDate ?? current.batchStartDate,
    nextDueDate: input.nextDueDate ?? current.nextDueDate ?? "",
    onboardingNotes:
      input.onboardingNotes ??
      current.onboardingNotes ??
      `Updated by ${actorName}`,
    checklist: mergedChecklist,
  };
  await writeLocalStore(store);

  return { referenceId: input.referenceId, updatedAt, checklist: mergedChecklist };
}

export async function upsertCrmFollowup(
  input: CrmFollowupInput,
  actorName: string
) {
  const updatedAt = new Date().toISOString();
  const config = getAppsScriptConfig();
  if (config) {
    const row = [
      input.referenceId,
      input.enquiryType,
      input.status,
      input.assignedTo,
      input.followUpDate,
      input.callNotes,
      actorName,
      updatedAt,
    ];
    await callAppsScript("teamUpsert", {
      module: "crm",
      fields: {
        "Reference ID": input.referenceId,
        "Enquiry Type": input.enquiryType,
        Status: input.status,
        "Assigned To": input.assignedTo,
        "Follow-up Date": input.followUpDate,
        "Call Notes": input.callNotes,
        "Updated By": actorName,
        "Updated At": updatedAt,
      },
      row,
    });
    await notifyWorkspacePush({
      title: `CRM Lead Updated (${input.status})`,
      body: `${input.referenceId}${input.assignedTo ? ` · Owner: ${input.assignedTo}` : ""} · by ${actorName}`,
      soundKind: "crm",
      targetTab: "crm",
      refId: input.referenceId,
    });
    return { updatedAt };
  }

  if (!canUseLocalFallback()) {
    throw new Error("GOOGLE_APPS_SCRIPT_URL is required in production.");
  }

  const store = await readLocalStore();
  const idx = store.crmFollowups.findIndex(
    (item) => item.referenceId === input.referenceId
  );
  const next = { ...input, updatedBy: actorName, updatedAt };
  if (idx >= 0) store.crmFollowups[idx] = next;
  else store.crmFollowups.unshift(next);
  await writeLocalStore(store);
  return { updatedAt };
}

export async function upsertTeamTask(
  input: TeamTaskInput,
  actorName: string
): Promise<TeamTaskRecord> {
  const isNew = !input.taskId?.trim();
  const taskId = input.taskId?.trim() || generateId("TSK");
  const updatedAt = new Date().toISOString();

  const existingLog = Array.isArray(input.activityLog) ? input.activityLog : [];
  const autoNote = input.activityNote?.trim()
    ? input.activityNote.trim()
    : isNew
      ? `Created task (${input.status})`
      : `Updated status: ${input.status}`;
  const activityLog: TaskActivityInput[] = [
    { at: updatedAt, by: actorName, note: autoNote },
    ...existingLog,
  ].slice(0, 30);

  const record: TeamTaskRecord = {
    taskId,
    title: input.title,
    description: input.description,
    assignee: input.assignee,
    priority: input.priority,
    dueDate: input.dueDate,
    status: input.status,
    createdBy: actorName,
    updatedAt,
    linkedRef: input.linkedRef || "",
    linkedLabel: input.linkedLabel || "",
    subtasks: Array.isArray(input.subtasks) ? input.subtasks : [],
    activityLog,
  };

  const config = getAppsScriptConfig();
  if (config) {
    const row = [
      record.taskId,
      record.title,
      record.description,
      record.assignee,
      record.priority,
      record.dueDate,
      record.status,
      record.createdBy,
      record.updatedAt,
    ];
    await callAppsScript("teamUpsert", {
      module: "tasks",
      fields: {
        "Task ID": record.taskId,
        Title: record.title,
        Description: record.description,
        Assignee: record.assignee,
        Priority: record.priority,
        "Due Date": record.dueDate,
        Status: record.status,
        "Created By": record.createdBy,
        "Updated At": record.updatedAt,
        "Linked Ref": record.linkedRef,
        "Linked Label": record.linkedLabel,
        "Subtasks JSON": JSON.stringify(record.subtasks),
        "Activity Log": JSON.stringify(record.activityLog),
      },
      row,
    });
    await notifyWorkspacePush({
      title: isNew ? `New Task: ${record.title}` : `Task Updated: ${record.title}`,
      body: `${record.status} · ${record.priority} · ${record.assignee} (by ${actorName})`,
      soundKind: "task",
      targetTab: "tasks",
      refId: record.taskId,
    });
    return record;
  }

  if (!canUseLocalFallback()) {
    throw new Error("GOOGLE_APPS_SCRIPT_URL is required in production.");
  }

  const store = await readLocalStore();
  const idx = store.tasks.findIndex((t) => t.taskId === taskId);
  if (idx >= 0) {
    const prevLog = Array.isArray(store.tasks[idx].activityLog)
      ? store.tasks[idx].activityLog
      : [];
    const mergedLog = existingLog.length > 0 ? activityLog : [activityLog[0], ...prevLog].slice(0, 30);
    store.tasks[idx] = { ...record, activityLog: mergedLog };
    await writeLocalStore(store);
    return store.tasks[idx];
  }
  store.tasks.unshift(record);
  await writeLocalStore(store);
  return record;
}

export async function upsertDailyStandup(
  input: DailyStandupInput,
  actorName: string,
  actorRole: TeamRole
): Promise<StandupRecord> {
  const standupId = input.standupId?.trim() || generateId("STD");
  const submittedAt = new Date().toISOString();
  const record: StandupRecord = {
    standupId,
    date: input.date,
    memberName: actorName,
    role: actorRole,
    yesterday: input.yesterday,
    today: input.today,
    blockers: input.blockers || "None",
    submittedAt,
  };

  const config = getAppsScriptConfig();
  if (config) {
    const row = [
      record.standupId,
      record.date,
      record.memberName,
      record.role,
      record.yesterday,
      record.today,
      record.blockers,
      record.submittedAt,
    ];
    await callAppsScript("teamUpsert", {
      module: "standups",
      fields: {
        "Standup ID": record.standupId,
        Date: record.date,
        "Member Name": record.memberName,
        Role: record.role,
        Yesterday: record.yesterday,
        Today: record.today,
        Blockers: record.blockers,
        "Submitted At": record.submittedAt,
      },
      row,
    });
    await notifyWorkspacePush({
      title: `Standup Logged: ${record.memberName}`,
      body: record.today.slice(0, 90),
      soundKind: "update",
      targetTab: "tasks",
      refId: record.standupId,
    });
    return record;
  }

  if (!canUseLocalFallback()) {
    throw new Error("GOOGLE_APPS_SCRIPT_URL is required in production.");
  }

  const store = await readLocalStore();
  const idx = store.standups.findIndex((s) => s.standupId === standupId);
  if (idx >= 0) store.standups[idx] = record;
  else store.standups.unshift(record);
  await writeLocalStore(store);
  return record;
}

export async function upsertPartnership(
  input: PartnershipInput,
  actorName: string
): Promise<PartnershipRecord> {
  const partnerId = input.partnerId?.trim() || generateId("PRT");
  const updatedAt = new Date().toISOString();
  const record: PartnershipRecord = {
    partnerId,
    category: input.category,
    organizationName: input.organizationName,
    location: input.location,
    contactPerson: input.contactPerson,
    phone: input.phone,
    email: input.email,
    stage: input.stage,
    nextActionDate: input.nextActionDate,
    drivesOrRolesCount: input.drivesOrRolesCount || "0",
    owner: input.owner || actorName,
    notes: input.notes,
    updatedAt,
  };

  const config = getAppsScriptConfig();
  if (config) {
    const row = [
      record.partnerId,
      record.category,
      record.organizationName,
      record.location,
      record.contactPerson,
      record.phone,
      record.email,
      record.stage,
      record.nextActionDate,
      record.drivesOrRolesCount,
      record.owner,
      record.notes,
      record.updatedAt,
    ];
    await callAppsScript("teamUpsert", {
      module: "partnerships",
      fields: {
        "Partner ID": record.partnerId,
        Category: record.category,
        "Organization Name": record.organizationName,
        Location: record.location,
        "Contact Person": record.contactPerson,
        Phone: record.phone,
        Email: record.email,
        Stage: record.stage,
        "Next Action Date": record.nextActionDate,
        "Drives / Roles Count": record.drivesOrRolesCount,
        Owner: record.owner,
        Notes: record.notes,
        "Updated At": record.updatedAt,
      },
      row,
    });
    await notifyWorkspacePush({
      title: `Partner Update: ${record.organizationName}`,
      body: `${record.category} · Stage: ${record.stage} (by ${actorName})`,
      soundKind: "update",
      targetTab: "partners",
      refId: record.partnerId,
    });
    return record;
  }

  if (!canUseLocalFallback()) {
    throw new Error("GOOGLE_APPS_SCRIPT_URL is required in production.");
  }

  const store = await readLocalStore();
  const idx = store.partnerships.findIndex((p) => p.partnerId === partnerId);
  if (idx >= 0) store.partnerships[idx] = record;
  else store.partnerships.unshift(record);
  await writeLocalStore(store);
  return record;
}

export async function upsertCohortPlacement(
  input: CohortPlacementInput,
  actorName: string
): Promise<PlacementRecord> {
  const recordId = input.recordId?.trim() || generateId("PLC");
  const updatedAt = new Date().toISOString();
  const record: PlacementRecord = {
    recordId,
    studentName: input.studentName,
    phone: input.phone,
    email: input.email,
    cohortBatch: input.cohortBatch,
    sspTrack: input.sspTrack,
    attendancePct: input.attendancePct,
    progressPct: input.progressPct,
    resumeReady: input.resumeReady,
    interviewCompany: input.interviewCompany,
    outcome: input.outcome,
    notes: input.notes,
    updatedBy: actorName,
    updatedAt,
  };

  const config = getAppsScriptConfig();
  if (config) {
    const row = [
      record.recordId,
      record.studentName,
      record.phone,
      record.email,
      record.cohortBatch,
      record.sspTrack,
      String(record.attendancePct),
      String(record.progressPct),
      record.resumeReady,
      record.interviewCompany,
      record.outcome,
      record.notes,
      record.updatedBy,
      record.updatedAt,
    ];
    await callAppsScript("teamUpsert", {
      module: "placements",
      fields: {
        "Record ID": record.recordId,
        "Student Name": record.studentName,
        Phone: record.phone,
        Email: record.email,
        "Cohort / Batch": record.cohortBatch,
        "SSP Track": record.sspTrack,
        "Attendance %": String(record.attendancePct),
        "Progress %": String(record.progressPct),
        "Resume Ready": record.resumeReady,
        "Interview Company": record.interviewCompany,
        Outcome: record.outcome,
        Notes: record.notes,
        "Updated By": record.updatedBy,
        "Updated At": record.updatedAt,
      },
      row,
    });
    await notifyWorkspacePush({
      title: `Cohort Update: ${record.studentName}`,
      body: `${record.outcome} · Attendance ${record.attendancePct}% · Progress ${record.progressPct}%`,
      soundKind: "update",
      targetTab: "cohort",
      refId: record.recordId,
    });
    return record;
  }

  if (!canUseLocalFallback()) {
    throw new Error("GOOGLE_APPS_SCRIPT_URL is required in production.");
  }

  const store = await readLocalStore();
  const idx = store.placements.findIndex((p) => p.recordId === recordId);
  if (idx >= 0) store.placements[idx] = record;
  else store.placements.unshift(record);
  await writeLocalStore(store);
  return record;
}

export async function upsertTeamMember(
  input: TeamMemberInput,
  actorName: string
): Promise<TeamMemberRecord> {
  const memberId = input.memberId?.trim() || generateId("MBR");
  const updatedAt = new Date().toISOString();
  const hashedPasscode = hashPasscode(input.passcode);
  const record: TeamMemberRecord = {
    memberId,
    name: input.name,
    role: input.role,
    active: input.active,
    addedBy: actorName,
    updatedAt,
  };

  const config = getAppsScriptConfig();
  if (config) {
    const row = [
      record.memberId,
      record.name,
      record.role,
      hashedPasscode,
      record.active ? "true" : "false",
      record.addedBy,
      record.updatedAt,
    ];
    await callAppsScript("teamUpsert", {
      module: "members",
      fields: {
        "Member ID": record.memberId,
        Name: record.name,
        Role: record.role,
        Passcode: hashedPasscode,
        Active: record.active ? "true" : "false",
        "Added By": record.addedBy,
        "Updated At": record.updatedAt,
      },
      row,
    });
    return record;
  }

  if (!canUseLocalFallback()) {
    throw new Error("GOOGLE_APPS_SCRIPT_URL is required in production.");
  }

  const store = await readLocalStore();
  const idx = store.members.findIndex((m) => m.memberId === memberId);
  const full = { ...record, passcode: hashedPasscode };
  if (idx >= 0) store.members[idx] = full;
  else store.members.unshift(full);
  await writeLocalStore(store);
  return record;
}

export async function upsertTeamAnnouncement(
  input: TeamAnnouncementInput,
  actorName: string,
  actorRole: TeamRole
): Promise<TeamAnnouncementRecord> {
  const announcementId = input.announcementId?.trim() || generateId("ANN");
  const createdAt = new Date().toISOString();
  const record: TeamAnnouncementRecord = {
    announcementId,
    category: input.category,
    title: input.title,
    message: input.message,
    pinned: Boolean(input.pinned),
    author: actorName,
    authorRole: actorRole,
    createdAt,
  };

  const config = getAppsScriptConfig();
  if (config) {
    const row = [
      record.announcementId,
      record.category,
      record.title,
      record.message,
      record.pinned ? "true" : "false",
      record.author,
      record.authorRole,
      record.createdAt,
    ];
    await callAppsScript("teamUpsert", {
      module: "announcements",
      fields: {
        "Announcement ID": record.announcementId,
        Category: record.category,
        Title: record.title,
        Message: record.message,
        Pinned: record.pinned ? "true" : "false",
        Author: record.author,
        "Author Role": record.authorRole,
        "Created At": record.createdAt,
      },
      row,
    });
    await notifyWorkspacePush({
      title: `Broadcast: ${record.title}`,
      body: `${actorName}: ${record.message.slice(0, 90)}`,
      soundKind: "update",
      targetTab: "broadcasts",
      refId: record.announcementId,
    });
    return record;
  }

  if (!canUseLocalFallback()) {
    throw new Error("GOOGLE_APPS_SCRIPT_URL is required in production.");
  }

  const store = await readLocalStore();
  const idx = store.announcements.findIndex(
    (a) => a.announcementId === announcementId
  );
  if (idx >= 0) store.announcements[idx] = record;
  else store.announcements.unshift(record);
  await writeLocalStore(store);
  await notifyWorkspacePush({
    title: `Broadcast: ${record.title}`,
    body: `${actorName}: ${record.message.slice(0, 90)}`,
    soundKind: "update",
    targetTab: "broadcasts",
    refId: record.announcementId,
  });
  return record;
}

export async function upsertPushToken(
  input: PushTokenInput,
  actorName: string,
  actorRole: TeamRole
): Promise<PushTokenRecord> {
  const updatedAt = new Date().toISOString();
  const record: PushTokenRecord = {
    token: input.token.trim(),
    memberName: actorName,
    role: actorRole,
    platform: input.platform,
    deviceName: input.deviceName || "",
    updatedAt,
  };

  const config = getAppsScriptConfig();
  if (config) {
    const row = [
      record.token,
      record.memberName,
      record.role,
      record.platform,
      record.deviceName,
      record.updatedAt,
    ];
    await callAppsScript("teamUpsert", {
      module: "pushTokens",
      fields: {
        Token: record.token,
        "Member Name": record.memberName,
        Role: record.role,
        Platform: record.platform,
        "Device Name": record.deviceName,
        "Updated At": record.updatedAt,
      },
      row,
    });
    return record;
  }

  if (!canUseLocalFallback()) {
    throw new Error("GOOGLE_APPS_SCRIPT_URL is required in production.");
  }

  const store = await readLocalStore();
  const tokens = store.pushTokens || [];
  const idx = tokens.findIndex((t) => t.token === record.token);
  if (idx >= 0) tokens[idx] = record;
  else tokens.unshift(record);
  store.pushTokens = tokens;
  await writeLocalStore(store);
  return record;
}

export async function listServerPushTokens(): Promise<string[]> {
  try {
    const config = getAppsScriptConfig();
    if (config) {
      const res = await callAppsScript<{
        tokens?: Array<Record<string, string>>;
      }>("teamGetPushTokens", {});
      return (res.tokens || [])
        .map((r) => String(r["Token"] || "").trim())
        .filter(Boolean);
    }

    if (canUseLocalFallback()) {
      const store = await readLocalStore();
      return (store.pushTokens || [])
        .map((t) => t.token.trim())
        .filter(Boolean);
    }
  } catch (err) {
    console.warn("[pushTokens] fetch failed:", err);
  }
  return [];
}

export async function prunePushTokens(deadTokens: string[]): Promise<void> {
  const unique = Array.from(new Set(deadTokens.map((t) => t.trim()).filter(Boolean)));
  if (unique.length === 0) return;
  try {
    const config = getAppsScriptConfig();
    if (config) {
      await Promise.allSettled(
        unique.map((token) =>
          callAppsScript("teamDelete", {
            module: "pushTokens",
            recordId: token,
          })
        )
      );
      return;
    }

    if (canUseLocalFallback()) {
      const store = await readLocalStore();
      const deadSet = new Set(unique);
      store.pushTokens = (store.pushTokens || []).filter(
        (t) => !deadSet.has(t.token.trim())
      );
      await writeLocalStore(store);
    }
  } catch (err) {
    console.warn("[pushTokens] prune failed:", err);
  }
}

export async function notifyWorkspacePush(params: {
  title: string;
  body: string;
  soundKind: PushSoundKind;
  targetTab: PushTargetTab;
  refId?: string;
}): Promise<void> {
  try {
    if (!getFirebaseMessagingConfig()) return;
    const tokens = await listServerPushTokens();
    if (tokens.length === 0) return;
    const res = await sendFcmWorkspacePush({
      tokens,
      title: params.title,
      body: params.body,
      soundKind: params.soundKind,
      targetTab: params.targetTab,
      refId: params.refId,
    });
    if (res.unregisteredTokens.length > 0) {
      await prunePushTokens(res.unregisteredTokens);
    }
  } catch (err) {
    console.warn("[push] notifyWorkspacePush skipped:", err);
  }
}

export async function sendDiagnosticTaskPush(actorName: string): Promise<{
  firebaseConfigured: boolean;
  tokenCount: number;
  sentCount: number;
  failedCount: number;
  error?: string;
}> {
  const firebaseConfigured = Boolean(getFirebaseMessagingConfig());
  const tokens = await listServerPushTokens();
  if (!firebaseConfigured) {
    return {
      firebaseConfigured: false,
      tokenCount: tokens.length,
      sentCount: 0,
      failedCount: 0,
      error: "Add FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL & FIREBASE_PRIVATE_KEY to Vercel Env.",
    };
  }
  if (tokens.length === 0) {
    return {
      firebaseConfigured: true,
      tokenCount: 0,
      sentCount: 0,
      failedCount: 0,
      error: "No tokens found in Push Tokens sheet tab (redeploy Code.gs & tap Re-register).",
    };
  }

  const res = await sendFcmWorkspacePush({
    tokens,
    title: "Task Push Test · Live",
    body: `Triggered by ${actorName} — Firebase push + ixhub_task.wav working!`,
    soundKind: "task",
    targetTab: "tasks",
    refId: "TEST-TASK",
  });
  if (res.unregisteredTokens.length > 0) {
    await prunePushTokens(res.unregisteredTokens);
  }

  return {
    firebaseConfigured,
    tokenCount: tokens.length,
    sentCount: res.sentCount,
    failedCount: res.failedCount,
    error: res.lastError,
  };
}

function buildWalkinValidatedEnquiry(
  input: CrmWalkinInput,
  actorName: string
): ValidatedEnquiry {
  const email = input.email.trim() || "walkin@ixhub.in";
  const noteText =
    input.callNotes.trim() || `Walk-in / direct lead added by ${actorName}`;
  const topic = input.programOrTopic.trim() || "Skill-to-Salary Program";

  if (input.enquiryType === "internship") {
    return {
      enquiryType: "internship",
      fullName: input.primaryName,
      email,
      phone: input.phone,
      college: input.organization || "Walk-in / Direct",
      qualification: "Student / Graduate",
      skillDomain: topic,
      internshipInterest: "Open to Both Pathways",
      ageGroup: "adult_18_plus",
      guardianName: "",
      guardianContact: "",
      guardianConsent: false,
      portfolioUrl: "",
      message: `${topic} — ${noteText}`,
      sourcePage: "/team-mobile",
      consent: true,
      honeypot: "",
    };
  }
  if (input.enquiryType === "college") {
    return {
      enquiryType: "college",
      institutionName: input.organization || input.primaryName,
      contactPerson: input.primaryName,
      designation: "Placement / Academic Contact",
      email,
      phone: input.phone,
      institutionLocation: "India",
      partnershipRequirements: [topic],
      message: noteText,
      sourcePage: "/team-mobile",
      consent: true,
      honeypot: "",
    };
  }
  if (input.enquiryType === "employer") {
    return {
      enquiryType: "employer",
      companyName: input.organization || input.primaryName,
      contactPerson: input.primaryName,
      email,
      phone: input.phone,
      hiringRequirements: topic,
      skillsOrRoles: topic,
      numberOfPositions: "",
      message: noteText,
      sourcePage: "/team-mobile",
      consent: true,
      honeypot: "",
    };
  }
  if (input.enquiryType === "general") {
    return {
      enquiryType: "general",
      fullName: input.primaryName,
      email,
      phone: input.phone,
      audienceRole: "Other",
      message: `${topic}${input.organization ? ` (${input.organization})` : ""} — ${noteText}`,
      sourcePage: "/team-mobile",
      consent: true,
      honeypot: "",
    };
  }
  return {
    enquiryType: "student",
    fullName: input.primaryName,
    email,
    phone: input.phone,
    organization: input.organization || "Walk-in / Direct",
    qualification: "Student / Job Seeker",
    areaOfInterest: topic,
    programInterested: topic,
    ageGroup: "adult_18_plus",
    guardianName: "",
    guardianContact: "",
    guardianConsent: false,
    portfolioUrl: "",
    message: noteText,
    sourcePage: "/team-mobile",
    consent: true,
    honeypot: "",
  };
}

export async function createWalkinCrmEnquiry(
  input: CrmWalkinInput,
  actorName: string
): Promise<{
  referenceId: string;
  updatedAt: string;
  enquiry: EnquiryCrmRecord;
}> {
  const referenceId = `IXH-WLK-${new Date()
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, "")}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
  const timestampIso = new Date().toISOString();
  const validated = buildWalkinValidatedEnquiry(input, actorName);
  const config = getAppsScriptConfig();

  if (config) {
    await submitToAppsScript({
      referenceId,
      timestampIso,
      enquiry: validated,
      resumeReference: "",
    });
  } else {
    if (!canUseLocalFallback()) {
      throw new Error("GOOGLE_APPS_SCRIPT_URL is required in production.");
    }
    await fs.mkdir(path.dirname(LOCAL_ENQUIRIES_FILE), {
      recursive: true,
      mode: 0o700,
    });
    await fs.appendFile(
      LOCAL_ENQUIRIES_FILE,
      `${JSON.stringify({
        referenceId,
        timestampIso,
        enquiryType: validated.enquiryType,
        resumeReference: "",
        sourcePage: "/team-mobile",
        enquiry: validated,
      })}\n`,
      { mode: 0o600 }
    );
  }

  const followupRes = await upsertCrmFollowup(
    {
      referenceId,
      enquiryType: input.enquiryType,
      status: input.status,
      assignedTo: actorName,
      followUpDate: input.followUpDate || "",
      callNotes: input.callNotes || `Walk-in lead added by ${actorName}`,
    },
    actorName
  );

  const enquiry: EnquiryCrmRecord = {
    referenceId,
    enquiryType: input.enquiryType,
    timestamp: timestampIso,
    primaryName: input.primaryName,
    organization: input.organization || "Walk-in / Direct",
    email: input.email || "",
    phone: input.phone,
    summary: input.programOrTopic || input.callNotes || "Walk-in Lead",
    sourcePage: "/team-mobile",
    resumeRef: "",
    rawFields: {},
    status: input.status,
    assignedTo: actorName,
    followUpDate: input.followUpDate || "",
    callNotes: input.callNotes || `Walk-in lead added by ${actorName}`,
    updatedBy: actorName,
    updatedAt: followupRes.updatedAt,
  };

  return { referenceId, updatedAt: followupRes.updatedAt, enquiry };
}

export async function fetchTeamDriveMedia(fileIdOrUrl: string): Promise<{
  fileId: string;
  fileName: string;
  mimeType: string;
  buffer: Buffer;
}> {
  const res = await callAppsScript<{
    fileId: string;
    fileName?: string;
    mimeType?: string;
    base64?: string;
  }>("teamGetMedia", { fileId: fileIdOrUrl });

  if (!res.base64) {
    throw new Error("Empty media payload returned from Drive.");
  }

  return {
    fileId: res.fileId || fileIdOrUrl,
    fileName: res.fileName || "ixhub-media",
    mimeType: res.mimeType || "application/octet-stream",
    buffer: Buffer.from(res.base64, "base64"),
  };
}
