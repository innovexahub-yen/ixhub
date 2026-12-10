import { z } from "zod";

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

export const SSP_PAYMENT_MODES = [
  "UPI",
  "Bank Transfer",
  "Card",
  "Cash",
  "Scholarship / Zero-Fee",
  "Pending",
] as const;

export const SSP_CHECKLIST_KEYS = [
  "docsVerified",
  "feeSettled",
  "groupAdded",
  "lmsSetup",
  "kickoffDone",
] as const;
export type SspChecklistKey = (typeof SSP_CHECKLIST_KEYS)[number];
export type SspChecklistState = Record<SspChecklistKey, boolean>;

export const sspUpdateSchema = z.object({
  referenceId: z.string().trim().min(4, "SSP Reference ID is required").max(80),
  sspTrack: z.string().trim().min(2).max(140).optional(),
  programFee: z.string().trim().max(40).optional(),
  discountOrScholarship: z.string().trim().max(80).optional(),
  amountPaid: z.string().trim().max(40).optional(),
  paymentMode: z.enum(SSP_PAYMENT_MODES).optional(),
  transactionRef: z.string().trim().max(100).optional(),
  nextDueDate: z.string().trim().max(30).optional(),
  counselorName: z.string().trim().max(100).optional(),
  batchStartDate: z.string().trim().max(30).optional(),
  onboardingNotes: z.string().trim().max(1500).optional(),
  checklist: z
    .object({
      docsVerified: z.boolean().optional(),
      feeSettled: z.boolean().optional(),
      groupAdded: z.boolean().optional(),
      lmsSetup: z.boolean().optional(),
      kickoffDone: z.boolean().optional(),
    })
    .optional(),
});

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

const phoneSchema = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone number")
  .max(24, "Phone number is too long")
  .regex(/^[+\d\s\-()]+$/, "Please enter a valid phone number");

const emailSchema = z
  .string()
  .trim()
  .email("Please enter a valid email address")
  .max(160);

const imageDataUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(val),
    "Must be a valid PNG, JPEG, or WebP image"
  )
  .refine(
    (val) => val.length <= 3_000_000,
    "Image file is too large (max ~2 MB after compression)"
  );

const optionalImageDataUrlSchema = z
  .string()
  .trim()
  .optional()
  .default("")
  .refine(
    (val) =>
      !val ||
      /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(val),
    "Must be a valid PNG, JPEG, or WebP image"
  )
  .refine(
    (val) => val.length <= 3_000_000,
    "Signature/image is too large"
  );

const optionalDocDataUrlSchema = z
  .string()
  .trim()
  .optional()
  .default("")
  .refine(
    (val) =>
      !val ||
      /^data:(application\/pdf|image\/(png|jpeg|jpg|webp));base64,[A-Za-z0-9+/=]+$/i.test(
        val
      ),
    "Document must be a PDF, PNG, JPEG, or WebP file"
  )
  .refine(
    (val) => val.length <= 4_500_000,
    "Document is too large (max ~3 MB)"
  );

export const teamLoginSchema = z.object({
  name: z.string().trim().min(2, "Enter your team member name").max(80),
  role: z.enum(TEAM_ROLES).optional().default("Ops"),
  passcode: z.string().trim().min(3, "Passcode is required").max(120),
});

export const sspOnboardingSchema = z
  .object({
    // Personal & Contact
    fullName: z.string().trim().min(2, "Student full name is required").max(120),
    dob: z.string().trim().min(4, "Date of birth is required").max(30),
    gender: z.enum(SSP_GENDERS),
    bloodGroup: z.enum(SSP_BLOOD_GROUPS).optional().default("Unknown"),
    phone: phoneSchema,
    whatsapp: phoneSchema.optional().or(z.literal("")).default(""),
    email: emailSchema,
    currentCity: z.string().trim().min(2, "Current city is required").max(100),
    // Identity & Address
    permanentAddress: z
      .string()
      .trim()
      .min(5, "Permanent address is required")
      .max(400),
    pinCode: z
      .string()
      .trim()
      .regex(/^\d{4,10}$/, "Enter a valid PIN / postal code"),
    aadhaarOrRegNo: z
      .string()
      .trim()
      .min(4, "Enter Aadhaar last-4 digits or Student Reg No")
      .max(40),
    // Academic & Career
    collegeOrSchool: z
      .string()
      .trim()
      .min(2, "College or school name is required")
      .max(180),
    department: z.string().trim().min(2, "Department or stream is required").max(120),
    yearOrBatch: z.string().trim().min(1, "Year / batch is required").max(60),
    qualification: z.string().trim().min(2, "Qualification is required").max(120),
    sspTrack: z.string().trim().min(2, "Select an SSP pathway track").max(140),
    careerGoal: z.string().trim().max(400).optional().default(""),
    // Guardian & Emergency
    ageGroup: z.enum(["adult_18_plus", "under_18"]).default("adult_18_plus"),
    guardianName: z.string().trim().max(120).optional().default(""),
    guardianRelation: z.string().trim().max(60).optional().default(""),
    guardianPhone: z.string().trim().max(24).optional().default(""),
    emergencyContact: z
      .string()
      .trim()
      .min(5, "Emergency contact name & phone required")
      .max(160),
    // Enrollment & Fee / Scholarship
    programFee: z.string().trim().max(40).optional().default("0"),
    discountOrScholarship: z.string().trim().max(80).optional().default("None"),
    amountPaid: z.string().trim().max(40).optional().default("0"),
    paymentMode: z.enum(SSP_PAYMENT_MODES).default("Pending"),
    transactionRef: z.string().trim().max(100).optional().default(""),
    counselorName: z.string().trim().min(2, "Counselor / referral name is required").max(100),
    batchStartDate: z.string().trim().max(30).optional().default(""),
    // Media & Verification
    photoDataUrl: imageDataUrlSchema,
    studentSignatureDataUrl: imageDataUrlSchema,
    guardianSignatureDataUrl: optionalImageDataUrlSchema,
    documentDataUrl: optionalDocDataUrlSchema,
    documentName: z.string().trim().max(160).optional().default(""),
    declarationConsent: z.literal(true, {
      message: "Student declaration consent is required",
    }),
    termsRefundConsent: z.literal(true, {
      message: "Terms & refund policy acknowledgment is required",
    }),
  })
  .superRefine((data, ctx) => {
    if (data.ageGroup === "under_18") {
      if (!data.guardianName || data.guardianName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["guardianName"],
          message: "Guardian name is required for under-18 students.",
        });
      }
      if (!data.guardianPhone || data.guardianPhone.trim().length < 7) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["guardianPhone"],
          message: "Guardian phone number is required for under-18 students.",
        });
      }
      if (!data.guardianSignatureDataUrl) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["guardianSignatureDataUrl"],
          message: "Guardian digital signature is required for under-18 students.",
        });
      }
    }
  });

export const crmFollowupSchema = z.object({
  referenceId: z.string().trim().min(2, "Reference ID is required").max(80),
  enquiryType: z.string().trim().min(2).max(40),
  status: z.enum(CRM_STATUSES),
  assignedTo: z.string().trim().max(80).optional().default(""),
  followUpDate: z.string().trim().max(30).optional().default(""),
  callNotes: z.string().trim().max(1500).optional().default(""),
});

export const taskSubtaskSchema = z.object({
  id: z.string().trim().min(1).max(40),
  title: z.string().trim().min(1).max(160),
  done: z.boolean(),
});

export const taskActivitySchema = z.object({
  at: z.string().trim().max(60),
  by: z.string().trim().max(80),
  note: z.string().trim().max(400),
});

export const teamTaskSchema = z.object({
  taskId: z.string().trim().max(60).optional().default(""),
  title: z.string().trim().min(2, "Task title is required").max(160),
  description: z.string().trim().max(1500).optional().default(""),
  assignee: z.string().trim().min(1, "Assignee is required").max(80),
  priority: z.enum(TASK_PRIORITIES).default("Medium"),
  dueDate: z.string().trim().max(30).optional().default(""),
  status: z.enum(TASK_STATUSES).default("Todo"),
  linkedRef: z.string().trim().max(80).optional().default(""),
  linkedLabel: z.string().trim().max(160).optional().default(""),
  subtasks: z.array(taskSubtaskSchema).max(20).optional().default([]),
  activityNote: z.string().trim().max(400).optional().default(""),
  activityLog: z.array(taskActivitySchema).max(50).optional().default([]),
});

export const dailyStandupSchema = z.object({
  standupId: z.string().trim().max(60).optional().default(""),
  date: z.string().trim().min(4, "Date is required").max(30),
  yesterday: z.string().trim().min(2, "Share what you completed").max(1000),
  today: z.string().trim().min(2, "Share today's plan").max(1000),
  blockers: z.string().trim().max(600).optional().default("None"),
});

export const partnershipSchema = z.object({
  partnerId: z.string().trim().max(60).optional().default(""),
  category: z.enum(PARTNER_CATEGORIES),
  organizationName: z.string().trim().min(2, "Organization name is required").max(180),
  location: z.string().trim().min(2, "Location is required").max(140),
  contactPerson: z.string().trim().min(2, "Contact person is required").max(120),
  phone: phoneSchema,
  email: emailSchema.optional().or(z.literal("")).default(""),
  stage: z.enum(PARTNER_STAGES).default("Outreach"),
  nextActionDate: z.string().trim().max(30).optional().default(""),
  drivesOrRolesCount: z.string().trim().max(40).optional().default("0"),
  owner: z.string().trim().max(80).optional().default(""),
  notes: z.string().trim().max(1500).optional().default(""),
});

export const cohortPlacementSchema = z.object({
  recordId: z.string().trim().max(60).optional().default(""),
  studentName: z.string().trim().min(2, "Student name is required").max(120),
  phone: phoneSchema,
  email: emailSchema.optional().or(z.literal("")).default(""),
  cohortBatch: z.string().trim().min(2, "Cohort / batch is required").max(80),
  sspTrack: z.string().trim().min(2, "SSP track is required").max(140),
  attendancePct: z.coerce.number().min(0).max(100).default(100),
  progressPct: z.coerce.number().min(0).max(100).default(0),
  resumeReady: z.enum(["Yes", "No"]).default("No"),
  interviewCompany: z.string().trim().max(160).optional().default(""),
  outcome: z.enum(PLACEMENT_OUTCOMES).default("In Training"),
  notes: z.string().trim().max(1200).optional().default(""),
});

export const teamMemberSchema = z.object({
  memberId: z.string().trim().max(60).optional().default(""),
  name: z.string().trim().min(2, "Name is required").max(80),
  role: z.enum(TEAM_ROLES),
  passcode: z.string().trim().min(4, "Passcode must be at least 4 characters").max(120),
  active: z.boolean().default(true),
});

export const ANNOUNCEMENT_CATEGORIES = [
  "Announcement",
  "Broadcast",
  "SOP / Update",
  "Win",
] as const;
export type AnnouncementCategory = (typeof ANNOUNCEMENT_CATEGORIES)[number];

export const teamAnnouncementSchema = z.object({
  announcementId: z.string().trim().max(60).optional().default(""),
  category: z.enum(ANNOUNCEMENT_CATEGORIES).default("Announcement"),
  title: z.string().trim().min(2, "Title is required").max(160),
  message: z.string().trim().min(2, "Message is required").max(1500),
  pinned: z.boolean().optional().default(false),
});

export const pushTokenSchema = z.object({
  token: z.string().trim().min(20, "Invalid device token").max(512),
  platform: z.enum(["android", "ios", "web"]).default("android"),
  deviceName: z.string().trim().max(120).optional().default(""),
});

export const crmWalkinSchema = z.object({
  enquiryType: z
    .enum(["student", "internship", "college", "employer", "general"])
    .default("student"),
  primaryName: z.string().trim().min(2, "Contact name is required").max(120),
  phone: z.string().trim().min(7, "Valid phone number is required").max(24),
  email: z.string().trim().max(140).optional().default(""),
  organization: z.string().trim().max(180).optional().default(""),
  programOrTopic: z.string().trim().max(180).optional().default(""),
  status: z.enum(CRM_STATUSES).default("New"),
  followUpDate: z.string().trim().max(40).optional().default(""),
  callNotes: z.string().trim().max(2000).optional().default(""),
});

export type SspOnboardingInput = z.infer<typeof sspOnboardingSchema>;
export type SspUpdateInput = z.infer<typeof sspUpdateSchema>;
export type TaskSubtaskInput = z.infer<typeof taskSubtaskSchema>;
export type TaskActivityInput = z.infer<typeof taskActivitySchema>;
export type CrmFollowupInput = z.infer<typeof crmFollowupSchema>;
export type TeamTaskInput = z.infer<typeof teamTaskSchema>;
export type DailyStandupInput = z.infer<typeof dailyStandupSchema>;
export type PartnershipInput = z.infer<typeof partnershipSchema>;
export type CohortPlacementInput = z.infer<typeof cohortPlacementSchema>;
export type TeamMemberInput = z.infer<typeof teamMemberSchema>;
export type TeamAnnouncementInput = z.infer<typeof teamAnnouncementSchema>;
export type PushTokenInput = z.infer<typeof pushTokenSchema>;
export type CrmWalkinInput = z.infer<typeof crmWalkinSchema>;
