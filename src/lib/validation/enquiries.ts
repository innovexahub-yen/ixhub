import { z } from "zod";

export const ENQUIRY_TYPES = [
  "student",
  "internship",
  "college",
  "employer",
  "general",
] as const;

export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

const phoneSchema = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone or WhatsApp number")
  .max(24, "Phone number is too long")
  .regex(/^[+\d\s\-()]+$/, "Please enter a valid phone number");

const emailSchema = z
  .string()
  .trim()
  .email("Please enter a valid email address")
  .max(160);

const optionalUrlSchema = z
  .string()
  .trim()
  .max(300)
  .optional()
  .refine(
    (val) => !val || /^https?:\/\/.+/i.test(val),
    "URL must start with http:// or https://"
  );

const baseAntiSpam = {
  honeypot: z.string().max(0, "Spam check failed").optional().default(""),
  consent: z.literal(true, {
    message: "You must explicitly consent before submitting.",
  }),
  sourcePage: z.string().trim().max(120).optional().default("/"),
};

const minorGuardianFields = {
  ageGroup: z.enum(["adult_18_plus", "under_18"]).default("adult_18_plus"),
  guardianName: z.string().trim().max(120).optional().default(""),
  guardianContact: z.string().trim().max(160).optional().default(""),
  guardianConsent: z.boolean().optional().default(false),
};

function validateMinorGuardian(
  data: {
    ageGroup: "adult_18_plus" | "under_18";
    guardianName?: string;
    guardianContact?: string;
    guardianConsent?: boolean;
  },
  ctx: z.RefinementCtx
) {
  if (data.ageGroup === "under_18") {
    if (!data.guardianName || data.guardianName.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["guardianName"],
        message: "Parent or guardian full name is required for under-18 applicants.",
      });
    }
    if (!data.guardianContact || data.guardianContact.trim().length < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["guardianContact"],
        message: "Parent or guardian email or phone is required for under-18 applicants.",
      });
    }
    if (data.guardianConsent !== true) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["guardianConsent"],
        message: "Explicit parent/guardian consent is required before submitting.",
      });
    }
  }
}

export const studentEnquirySchema = z
  .object({
    enquiryType: z.literal("student"),
    fullName: z.string().trim().min(2, "Full name is required").max(120),
    email: emailSchema,
    phone: phoneSchema,
    organization: z
      .string()
      .trim()
      .min(2, "College, school, or organisation name is required")
      .max(180),
    qualification: z
      .string()
      .trim()
      .min(2, "Degree, class, or qualification is required")
      .max(120),
    areaOfInterest: z
      .string()
      .trim()
      .min(2, "Please select an area of interest")
      .max(120),
    programInterested: z
      .string()
      .trim()
      .min(2, "Please select a programme or course")
      .max(160),
    portfolioUrl: optionalUrlSchema,
    message: z.string().trim().max(1500).optional().default(""),
    ...minorGuardianFields,
    ...baseAntiSpam,
  })
  .superRefine(validateMinorGuardian);

export const internshipEnquirySchema = z
  .object({
    enquiryType: z.literal("internship"),
    fullName: z.string().trim().min(2, "Full name is required").max(120),
    email: emailSchema,
    phone: phoneSchema,
    college: z.string().trim().min(2, "College or institution is required").max(180),
    qualification: z.string().trim().min(2, "Qualification is required").max(120),
    internshipInterest: z.enum(
      [
        "Real Company Internship",
        "Structured Simulated Internship",
        "Open to Both Pathways",
      ],
      {
        message: "Please select an internship pathway",
      }
    ),
    skillDomain: z
      .string()
      .trim()
      .min(2, "Please select your preferred technical domain")
      .max(120),
    portfolioUrl: optionalUrlSchema,
    message: z.string().trim().max(1500).optional().default(""),
    ...minorGuardianFields,
    ...baseAntiSpam,
  })
  .superRefine(validateMinorGuardian);

export const collegeEnquirySchema = z.object({
  enquiryType: z.literal("college"),
  institutionName: z
    .string()
    .trim()
    .min(2, "Institution name is required")
    .max(200),
  contactPerson: z.string().trim().min(2, "Contact person is required").max(120),
  designation: z.string().trim().min(2, "Designation is required").max(120),
  email: emailSchema,
  phone: phoneSchema,
  institutionLocation: z
    .string()
    .trim()
    .min(2, "City and state are required")
    .max(160),
  partnershipRequirements: z
    .array(z.string().trim().max(120))
    .min(1, "Please select at least one partnership area"),
  message: z.string().trim().max(2000).optional().default(""),
  ...baseAntiSpam,
});

export const employerEnquirySchema = z.object({
  enquiryType: z.literal("employer"),
  companyName: z.string().trim().min(2, "Company name is required").max(180),
  contactPerson: z.string().trim().min(2, "Contact person is required").max(120),
  email: emailSchema,
  phone: phoneSchema,
  hiringRequirements: z
    .string()
    .trim()
    .min(2, "Please describe your hiring or talent requirement")
    .max(200),
  skillsOrRoles: z
    .string()
    .trim()
    .min(2, "Please specify required skills or roles")
    .max(300),
  numberOfPositions: z.string().trim().max(40).optional().default(""),
  message: z.string().trim().max(2000).optional().default(""),
  ...baseAntiSpam,
});

export const generalEnquirySchema = z.object({
  enquiryType: z.literal("general"),
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: emailSchema,
  phone: phoneSchema,
  audienceRole: z.enum([
    "Student / Learner",
    "Parent / Guardian",
    "College / University",
    "Employer / Recruiter",
    "Other",
  ]),
  message: z
    .string()
    .trim()
    .min(10, "Please enter a brief message (at least 10 characters)")
    .max(2000),
  ...baseAntiSpam,
});

export function parseEnquiryPayload(payload: unknown) {
  if (!payload || typeof payload !== "object" || !("enquiryType" in payload)) {
    return {
      success: false as const,
      error: "Missing enquiryType",
      fieldErrors: {} as Record<string, string[]>,
    };
  }

  const type = (payload as { enquiryType: unknown }).enquiryType;
  let result;
  switch (type) {
    case "student":
      result = studentEnquirySchema.safeParse(payload);
      break;
    case "internship":
      result = internshipEnquirySchema.safeParse(payload);
      break;
    case "college":
      result = collegeEnquirySchema.safeParse(payload);
      break;
    case "employer":
      result = employerEnquirySchema.safeParse(payload);
      break;
    case "general":
      result = generalEnquirySchema.safeParse(payload);
      break;
    default:
      return {
        success: false as const,
        error: "Unsupported enquiry type",
        fieldErrors: {} as Record<string, string[]>,
      };
  }

  if (!result.success) {
    return {
      success: false as const,
      error: result.error.issues[0]?.message || "Validation failed",
      fieldErrors: result.error.flatten().fieldErrors as Record<
        string,
        string[]
      >,
    };
  }

  return {
    success: true as const,
    data: result.data,
  };
}

export type ValidatedEnquiry =
  | z.infer<typeof studentEnquirySchema>
  | z.infer<typeof internshipEnquirySchema>
  | z.infer<typeof collegeEnquirySchema>
  | z.infer<typeof employerEnquirySchema>
  | z.infer<typeof generalEnquirySchema>;
