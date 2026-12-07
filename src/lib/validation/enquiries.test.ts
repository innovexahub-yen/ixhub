import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseEnquiryPayload } from "./enquiries.ts";

describe("Enquiry validation schemas", () => {
  it("accepts a valid 18+ student enquiry", () => {
    const res = parseEnquiryPayload({
      enquiryType: "student",
      fullName: "Aarav Kumar",
      email: "aarav@example.com",
      phone: "+91 9876543210",
      organization: "Hosur Engineering College",
      qualification: "B.E. CSE Final Year",
      areaOfInterest: "Career-Focused Courses & Skill Development",
      programInterested: "Artificial Intelligence and Machine Learning",
      ageGroup: "adult_18_plus",
      consent: true,
      honeypot: "",
    });
    assert.equal(res.success, true);
  });

  it("blocks under-18 student enquiry without guardian name, contact, and guardianConsent", () => {
    const res = parseEnquiryPayload({
      enquiryType: "student",
      fullName: "Diya S",
      email: "diya@example.com",
      phone: "9876543210",
      organization: "Higher Secondary School",
      qualification: "Class 12",
      areaOfInterest: "Class 11–12 Career Pathways (Future Initiative)",
      programInterested: "Python Programming",
      ageGroup: "under_18",
      guardianName: "",
      guardianContact: "",
      guardianConsent: false,
      consent: true,
      honeypot: "",
    });
    assert.equal(res.success, false);
    if (!res.success) {
      assert.ok(res.fieldErrors.guardianName);
      assert.ok(res.fieldErrors.guardianContact);
      assert.ok(res.fieldErrors.guardianConsent);
    }
  });

  it("accepts under-18 student enquiry when guardian details and explicit guardian consent are provided", () => {
    const res = parseEnquiryPayload({
      enquiryType: "student",
      fullName: "Diya S",
      email: "diya@example.com",
      phone: "9876543210",
      organization: "Higher Secondary School",
      qualification: "Class 12",
      areaOfInterest: "Class 11–12 Career Pathways (Future Initiative)",
      programInterested: "Python Programming",
      ageGroup: "under_18",
      guardianName: "Suresh K",
      guardianContact: "suresh@example.com",
      guardianConsent: true,
      consent: true,
      honeypot: "",
    });
    assert.equal(res.success, true);
  });

  it("rejects submission if consent is not explicitly true or honeypot is filled", () => {
    const noConsent = parseEnquiryPayload({
      enquiryType: "employer",
      companyName: "Tech Works",
      contactPerson: "Rohan",
      email: "rohan@techworks.in",
      phone: "9999999999",
      hiringRequirements: "Entry-Level Full-Time Hiring",
      skillsOrRoles: "Full Stack Development",
      consent: false,
    });
    assert.equal(noConsent.success, false);

    const bot = parseEnquiryPayload({
      enquiryType: "general",
      fullName: "Bot",
      email: "bot@example.com",
      phone: "9999999999",
      audienceRole: "Other",
      message: "Automated spam payload test message",
      consent: true,
      honeypot: "https://spam.example",
    });
    assert.equal(bot.success, false);
  });

  it("validates college partnership and internship schemas", () => {
    const college = parseEnquiryPayload({
      enquiryType: "college",
      institutionName: "ABC Institute of Technology",
      contactPerson: "Dr. Meena",
      designation: "Placement Officer",
      email: "placement@abcit.edu.in",
      phone: "9876501234",
      institutionLocation: "Hosur, Tamil Nadu",
      partnershipRequirements: ["Campus Skill Assessments", "Internship Programmes"],
      consent: true,
    });
    assert.equal(college.success, true);

    const internship = parseEnquiryPayload({
      enquiryType: "internship",
      fullName: "Karthik R",
      email: "karthik@example.com",
      phone: "9876501235",
      college: "ABC Institute",
      qualification: "B.Tech 3rd Year",
      internshipInterest: "Structured Simulated Internship",
      skillDomain: "Full Stack Development",
      consent: true,
    });
    assert.equal(internship.success, true);
  });
});
