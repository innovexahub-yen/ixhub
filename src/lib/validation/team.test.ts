import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  sspOnboardingSchema,
  crmFollowupSchema,
  teamTaskSchema,
  partnershipSchema,
  cohortPlacementSchema,
} from "./team.ts";

const SAMPLE_PNG_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

describe("Team validation schemas", () => {
  it("validates adult SSP onboarding with photo and student signature", () => {
    const res = sspOnboardingSchema.safeParse({
      fullName: "Kavya S",
      dob: "2004-05-12",
      gender: "Female",
      bloodGroup: "O+",
      phone: "9876543210",
      whatsapp: "9876543210",
      email: "kavya@example.com",
      currentCity: "Hosur",
      permanentAddress: "14 Anna Nagar, Hosur, Tamil Nadu",
      pinCode: "635109",
      aadhaarOrRegNo: "4821",
      collegeOrSchool: "Adhiyamaan College of Engineering",
      department: "Computer Science",
      yearOrBatch: "Final Year 2026",
      qualification: "B.E CSE",
      sspTrack: "Full Stack Development",
      careerGoal: "Full Stack Engineer",
      ageGroup: "adult_18_plus",
      emergencyContact: "Suresh (Father) - 9876500000",
      programFee: "15000",
      discountOrScholarship: "Merit 10%",
      amountPaid: "5000",
      paymentMode: "UPI",
      transactionRef: "UTR123456",
      counselorName: "Ananya",
      batchStartDate: "2026-12-15",
      photoDataUrl: SAMPLE_PNG_DATA_URL,
      studentSignatureDataUrl: SAMPLE_PNG_DATA_URL,
      declarationConsent: true,
      termsRefundConsent: true,
    });

    assert.equal(res.success, true);
  });

  it("enforces guardian details and guardian signature for under-18 SSP students", () => {
    const res = sspOnboardingSchema.safeParse({
      fullName: "Rohan K",
      dob: "2010-08-20",
      gender: "Male",
      phone: "9876543210",
      email: "rohan@example.com",
      currentCity: "Hosur",
      permanentAddress: "22 Gandhi Road, Hosur",
      pinCode: "635109",
      aadhaarOrRegNo: "9102",
      collegeOrSchool: "Hosur Public School",
      department: "Class 11 CS",
      yearOrBatch: "2026",
      qualification: "Higher Secondary",
      sspTrack: "Python Programming",
      ageGroup: "under_18",
      emergencyContact: "Meena - 9876511111",
      counselorName: "Ananya",
      photoDataUrl: SAMPLE_PNG_DATA_URL,
      studentSignatureDataUrl: SAMPLE_PNG_DATA_URL,
      declarationConsent: true,
      termsRefundConsent: true,
    });

    assert.equal(res.success, false);
    if (!res.success) {
      const paths = res.error.issues.map((i) => i.path.join("."));
      assert.ok(paths.includes("guardianName"));
      assert.ok(paths.includes("guardianPhone"));
      assert.ok(paths.includes("guardianSignatureDataUrl"));
    }
  });

  it("validates CRM, Task, Partnership, and Cohort Placement inputs", () => {
    assert.equal(
      crmFollowupSchema.safeParse({
        referenceId: "IXH-20261208-ABC123",
        enquiryType: "student",
        status: "Qualified",
        assignedTo: "Ananya",
        followUpDate: "2026-12-10",
        callNotes: "Interested in weekend batch",
      }).success,
      true
    );

    assert.equal(
      teamTaskSchema.safeParse({
        title: "Call Hosur Polytechnic TPO",
        assignee: "Vikram",
        priority: "High",
        status: "In Progress",
      }).success,
      true
    );

    assert.equal(
      partnershipSchema.safeParse({
        category: "College",
        organizationName: "Government Engineering College",
        location: "Krishnagiri, TN",
        contactPerson: "Dr. Ramesh",
        phone: "9876543210",
        stage: "MoU",
      }).success,
      true
    );

    assert.equal(
      cohortPlacementSchema.safeParse({
        studentName: "Kavya S",
        phone: "9876543210",
        cohortBatch: "Batch Dec-2026",
        sspTrack: "Full Stack Development",
        attendancePct: 92,
        progressPct: 75,
        resumeReady: "Yes",
        outcome: "Shortlisted",
      }).success,
      true
    );
  });
});
