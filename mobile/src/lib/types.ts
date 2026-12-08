export const TEAM_ROLES = [
  "Founder",
  "Admin",
  "Counselor",
  "Placement",
  "Ops",
] as const;
export type TeamRole = (typeof TEAM_ROLES)[number];

export const CRM_STATUSES = [
  "New",
  "Contacted",
  "Qualified",
  "Enrolled",
  "Closed",
] as const;
export type CrmStatus = (typeof CRM_STATUSES)[number];

export const TASK_PRIORITIES = ["Low", "Medium", "High", "Urgent"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const TASK_STATUSES = [
  "Todo",
  "In Progress",
  "Review",
  "Done",
] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const PARTNER_CATEGORIES = ["College", "Employer"] as const;
export type PartnerCategory = (typeof PARTNER_CATEGORIES)[number];

export const PARTNER_STAGES = [
  "Outreach",
  "Meeting",
  "MoU",
  "Active",
  "Paused",
] as const;
export type PartnerStage = (typeof PARTNER_STAGES)[number];

export const PLACEMENT_OUTCOMES = [
  "In Training",
  "Shortlisted",
  "Offered",
  "Placed",
  "Dropped",
] as const;
export type PlacementOutcome = (typeof PLACEMENT_OUTCOMES)[number];

export const SSP_GENDERS = [
  "Female",
  "Male",
  "Non-Binary",
  "Prefer not to say",
] as const;

export const SSP_BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "O+",
  "O-",
  "AB+",
  "AB-",
  "Unknown",
] as const;

export const SSP_PAYMENT_MODES = [
  "UPI",
  "Bank Transfer",
  "Card",
  "Cash",
  "Scholarship / Zero-Fee",
  "Pending",
] as const;

export const SSP_PROGRAMS = [
  "Artificial Intelligence and Machine Learning",
  "Data Science",
  "Full Stack Development",
  "Python Programming",
  "Cloud Computing",
  "Cybersecurity",
  "Data Analytics",
  "SSP Career Foundation & Placement",
  "SSP Simulated Internship Track",
] as const;

export interface TeamSessionInfo {
  name: string;
  role: TeamRole;
  authSource?: string;
}

export interface EnquiryRecord {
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
}

export interface TaskRecord {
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

export interface WorkspaceData {
  storageMode: "apps_script" | "local_dev";
  enquiries: EnquiryRecord[];
  sspRecords: SspRecord[];
  tasks: TaskRecord[];
  standups: StandupRecord[];
  partnerships: PartnershipRecord[];
  placements: PlacementRecord[];
  members: TeamMemberRecord[];
}

export type AppTab = "crm" | "ssp" | "tasks" | "partners" | "cohort";
