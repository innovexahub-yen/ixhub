import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import {
  createSspOnboarding,
  fetchTeamWorkspace,
  updateSspRecord,
  upsertCohortPlacement,
  upsertCrmFollowup,
  upsertDailyStandup,
  upsertPartnership,
  upsertTeamAnnouncement,
  upsertTeamMember,
  upsertTeamTask,
  upsertPushToken,
  prunePushTokens,
  verifySheetTeamMember,
} from "./teamService.ts";

const SAMPLE_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

describe("Team Service end-to-end Add & Edit persistence (isolated local_dev)", () => {
  it("creates, edits, and fetches CRM, SSP, Tasks, Standups, Partnerships, Placements, and Members", async () => {
    const prevAppsUrl = process.env.GOOGLE_APPS_SCRIPT_URL;
    process.env.GOOGLE_APPS_SCRIPT_URL = "";

    const localTeamDir = path.join(process.cwd(), ".local_team");
    const workspaceFile = path.join(localTeamDir, "workspace.json");
    let backup: string | null = null;
    try {
      backup = await fs.readFile(workspaceFile, "utf8");
    } catch {
      backup = null;
    }

    try {
      await fs.rm(workspaceFile, { force: true });

      // 1. CRM Followup Add & Edit
      await upsertCrmFollowup(
        {
          referenceId: "IXH-TEST-100",
          enquiryType: "student",
          status: "Contacted",
          assignedTo: "jaiakash@ixhub.in",
          followUpDate: "2026-12-10",
          callNotes: "Initial call completed",
        },
        "jaiakash@ixhub.in"
      );
      await upsertCrmFollowup(
        {
          referenceId: "IXH-TEST-100",
          enquiryType: "student",
          status: "Qualified",
          assignedTo: "jaiakash@ixhub.in",
          followUpDate: "2026-12-12",
          callNotes: "Confirmed weekend batch interest",
        },
        "jaiakash@ixhub.in"
      );

      // 2. SSP Onboarding Add
      const sspRes = await createSspOnboarding(
        {
          fullName: "Test Learner",
          dob: "2005-03-14",
          gender: "Female",
          bloodGroup: "O+",
          phone: "9876543210",
          whatsapp: "9876543210",
          email: "learner@example.com",
          currentCity: "Hosur",
          permanentAddress: "12 MG Road, Hosur",
          pinCode: "635109",
          aadhaarOrRegNo: "4321",
          collegeOrSchool: "Hosur Engineering College",
          department: "CSE",
          yearOrBatch: "2026",
          qualification: "B.E",
          sspTrack: "Full Stack Development",
          careerGoal: "Backend Engineer",
          ageGroup: "adult_18_plus",
          guardianName: "",
          guardianRelation: "",
          guardianPhone: "",
          emergencyContact: "Parent - 9876500000",
          programFee: "15000",
          discountOrScholarship: "None",
          amountPaid: "5000",
          paymentMode: "UPI",
          transactionRef: "UTR998877",
          counselorName: "jaiakash@ixhub.in",
          batchStartDate: "2026-12-15",
          photoDataUrl: SAMPLE_PNG,
          studentSignatureDataUrl: SAMPLE_PNG,
          guardianSignatureDataUrl: "",
          documentDataUrl: "",
          documentName: "",
          declarationConsent: true,
          termsRefundConsent: true,
        },
        "jaiakash@ixhub.in"
      );
      assert.ok(sspRes.referenceId.startsWith("SSP-"));
      await updateSspRecord(
        {
          referenceId: sspRes.referenceId,
          amountPaid: "15000",
          nextDueDate: "2026-12-20",
          onboardingNotes: "Full fee collected",
          checklist: {
            docsVerified: true,
            feeSettled: true,
          },
        },
        "jaiakash@ixhub.in"
      );

      // 3. Task Add & Edit (with subtasks, linked customer & activity log)
      const createdTask = await upsertTeamTask(
        {
          taskId: "",
          title: "Call College TPO",
          description: "Discuss MoU",
          assignee: "jaiakash@ixhub.in",
          priority: "High",
          dueDate: "2026-12-14",
          status: "Todo",
          linkedRef: sspRes.referenceId,
          linkedLabel: "SSP · Test Learner",
          subtasks: [{ id: "st-1", title: "Verify docs", done: true }],
          activityNote: "Assigned follow-up",
          activityLog: [],
        },
        "jaiakash@ixhub.in"
      );
      const updatedTask = await upsertTeamTask(
        {
          taskId: createdTask.taskId,
          title: "Call College TPO",
          description: "MoU signed",
          assignee: "jaiakash@ixhub.in",
          priority: "High",
          dueDate: "2026-12-14",
          status: "Done",
          linkedRef: sspRes.referenceId,
          linkedLabel: "SSP · Test Learner",
          subtasks: [{ id: "st-1", title: "Verify docs", done: true }],
          activityNote: "Completed MoU",
          activityLog: createdTask.activityLog,
        },
        "jaiakash@ixhub.in"
      );
      assert.equal(updatedTask.status, "Done");
      assert.equal(updatedTask.subtasks.length, 1);
      assert.ok(updatedTask.activityLog.length >= 2);

      // 4. Standup Add & Edit (idempotent update by standupId)
      const createdStandup = await upsertDailyStandup(
        {
          standupId: "",
          date: "2026-12-08",
          yesterday: "Onboarded 2 students",
          today: "Follow up employer drives",
          blockers: "None",
        },
        "jaiakash@ixhub.in",
        "Admin"
      );
      await upsertDailyStandup(
        {
          standupId: createdStandup.standupId,
          date: "2026-12-08",
          yesterday: "Onboarded 3 students",
          today: "Follow up employer drives",
          blockers: "None",
        },
        "jaiakash@ixhub.in",
        "Admin"
      );

      // 5. Partnership Add & Edit
      const createdPartner = await upsertPartnership(
        {
          partnerId: "",
          category: "College",
          organizationName: "Adhiyamaan College",
          location: "Hosur, TN",
          contactPerson: "Dr. Kumar",
          phone: "9876543210",
          email: "tpo@ace.edu.in",
          stage: "Outreach",
          nextActionDate: "2026-12-16",
          drivesOrRolesCount: "2",
          owner: "jaiakash@ixhub.in",
          notes: "Initial intro",
        },
        "jaiakash@ixhub.in"
      );
      await upsertPartnership(
        {
          partnerId: createdPartner.partnerId,
          category: "College",
          organizationName: "Adhiyamaan College",
          location: "Hosur, TN",
          contactPerson: "Dr. Kumar",
          phone: "9876543210",
          email: "tpo@ace.edu.in",
          stage: "MoU",
          nextActionDate: "2026-12-20",
          drivesOrRolesCount: "3",
          owner: "jaiakash@ixhub.in",
          notes: "MoU scheduled",
        },
        "jaiakash@ixhub.in"
      );

      // 6. Cohort Placement Add & Edit
      const createdPlacement = await upsertCohortPlacement(
        {
          recordId: "",
          studentName: "Test Learner",
          phone: "9876543210",
          email: "learner@example.com",
          cohortBatch: "Dec-2026",
          sspTrack: "Full Stack Development",
          attendancePct: 90,
          progressPct: 50,
          resumeReady: "No",
          interviewCompany: "",
          outcome: "In Training",
          notes: "Good progress",
        },
        "jaiakash@ixhub.in"
      );
      await upsertCohortPlacement(
        {
          recordId: createdPlacement.recordId,
          studentName: "Test Learner",
          phone: "9876543210",
          email: "learner@example.com",
          cohortBatch: "Dec-2026",
          sspTrack: "Full Stack Development",
          attendancePct: 95,
          progressPct: 100,
          resumeReady: "Yes",
          interviewCompany: "Zoho",
          outcome: "Placed",
          notes: "Selected!",
        },
        "jaiakash@ixhub.in"
      );

      // 7. Team Member Add & Verify
      await upsertTeamMember(
        {
          memberId: "",
          name: "counselor@ixhub.in",
          role: "Counselor",
          passcode: "pass1234",
          active: true,
        },
        "jaiakash@ixhub.in"
      );
      const verifiedMember = await verifySheetTeamMember({
        name: "counselor@ixhub.in",
        passcode: "pass1234",
      });
      assert.deepEqual(verifiedMember, {
        name: "counselor@ixhub.in",
        role: "Counselor",
      });

      // Fetch workspace and verify all edits persisted cleanly without duplicates
      const ws = await fetchTeamWorkspace();
      assert.equal(ws.storageMode, "local_dev");
      assert.equal(ws.sspRecords.length, 1);
      assert.equal(ws.tasks.length, 1);
      assert.equal(ws.tasks[0].status, "Done");
      assert.equal(ws.standups.length, 1);
      assert.equal(ws.partnerships.length, 1);
      assert.equal(ws.partnerships[0].stage, "MoU");
      assert.equal(ws.placements.length, 1);
      assert.equal(ws.placements[0].outcome, "Placed");
      assert.equal(ws.members.length, 1);

      await upsertTeamAnnouncement(
        {
          announcementId: "",
          category: "Broadcast",
          title: "New Cohort Launch",
          message: "Orientation starts Monday 10 AM.",
          pinned: true,
        },
        "jaiakash@ixhub.in",
        "Admin"
      );
      const wsAfterAnn = await fetchTeamWorkspace();
      assert.equal(wsAfterAnn.announcements.length, 1);

      await upsertPushToken(
        { token: "fcm-test-token-1234567890-abcdef", platform: "android", deviceName: "pixel" },
        "jaiakash@ixhub.in",
        "Admin"
      );
      await prunePushTokens(["fcm-test-token-1234567890-abcdef"]);
    } finally {
      process.env.GOOGLE_APPS_SCRIPT_URL = prevAppsUrl;
      if (backup !== null) {
        await fs.mkdir(localTeamDir, { recursive: true, mode: 0o700 });
        await fs.writeFile(workspaceFile, backup, { mode: 0o600 });
      } else {
        await fs.rm(workspaceFile, { force: true });
      }
    }
  });
});
