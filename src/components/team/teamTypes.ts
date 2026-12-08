import type {
  CrmStatus,
  PartnerCategory,
  PartnerStage,
  PlacementOutcome,
  TaskPriority,
  TaskStatus,
  TeamRole,
} from "@/lib/validation/team";

export interface TeamSessionInfo {
  name: string;
  role: TeamRole;
  authSource?: string;
}

export interface ClientEnquiryRecord {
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
  status: CrmStatus;
  assignedTo: string;
  followUpDate: string;
  callNotes: string;
  updatedBy: string;
  updatedAt: string;
}

export interface ClientSspRecord {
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
}

export interface ClientTaskRecord {
  taskId: string;
  title: string;
  description: string;
  assignee: string;
  priority: TaskPriority;
  dueDate: string;
  status: TaskStatus;
  createdBy: string;
  updatedAt: string;
}

export interface ClientStandupRecord {
  standupId: string;
  date: string;
  memberName: string;
  role: TeamRole;
  yesterday: string;
  today: string;
  blockers: string;
  submittedAt: string;
}

export interface ClientPartnershipRecord {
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

export interface ClientPlacementRecord {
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

export interface ClientTeamMemberRecord {
  memberId: string;
  name: string;
  role: TeamRole;
  active: boolean;
  addedBy: string;
  updatedAt: string;
}

export interface ClientWorkspaceData {
  storageMode: "apps_script" | "local_dev";
  enquiries: ClientEnquiryRecord[];
  sspRecords: ClientSspRecord[];
  tasks: ClientTaskRecord[];
  standups: ClientStandupRecord[];
  partnerships: ClientPartnershipRecord[];
  placements: ClientPlacementRecord[];
  members: ClientTeamMemberRecord[];
}

export type TeamTabKey = "crm" | "ssp" | "tasks" | "partners" | "cohort";
