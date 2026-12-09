"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileUp,
  GraduationCap,
  PenTool,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { programsData } from "@/data/programs";
import {
  SSP_BLOOD_GROUPS,
  SSP_GENDERS,
  SSP_PAYMENT_MODES,
} from "@/lib/validation/team";
import type { ClientSspRecord } from "./teamTypes";
import {
  formatShortDate,
  inputClassName,
  labelClassName,
  StatusBadge,
} from "./TeamUiPrimitives";
import { PhotoCaptureField } from "./PhotoCaptureField";
import { SignaturePadField } from "./SignaturePadField";

type SspStepIndex = 0 | 1 | 2 | 3 | 4;

const STEP_TABS = [
  { label: "1. Personal & ID" },
  { label: "2. Academic" },
  { label: "3. Guardian" },
  { label: "4. Fee & Batch" },
  { label: "5. Photo & Sign" },
] as const;

export function SspOnboardingView({
  sspRecords,
  currentUserName,
  onSspCreated,
}: {
  sspRecords: ClientSspRecord[];
  currentUserName: string;
  onSspCreated: (record: ClientSspRecord) => void;
}) {
  const [mode, setMode] = useState<"form" | "list">("form");
  const [step, setStep] = useState<SspStepIndex>(0);

  // 1. Personal, Identity & Address
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState<(typeof SSP_GENDERS)[number]>("Female");
  const [bloodGroup, setBloodGroup] =
    useState<(typeof SSP_BLOOD_GROUPS)[number]>("Unknown");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [currentCity, setCurrentCity] = useState("Hosur");
  const [permanentAddress, setPermanentAddress] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [aadhaarOrRegNo, setAadhaarOrRegNo] = useState("");

  // 2. Academic & Career
  const [collegeOrSchool, setCollegeOrSchool] = useState("");
  const [department, setDepartment] = useState("");
  const [yearOrBatch, setYearOrBatch] = useState("");
  const [qualification, setQualification] = useState("");
  const [sspTrack, setSspTrack] = useState(
    programsData[0]?.title || "Artificial Intelligence and Machine Learning"
  );
  const [careerGoal, setCareerGoal] = useState("");

  // 3. Guardian & Emergency
  const [ageGroup, setAgeGroup] = useState<"adult_18_plus" | "under_18">(
    "adult_18_plus"
  );
  const [guardianName, setGuardianName] = useState("");
  const [guardianRelation, setGuardianRelation] = useState("Parent");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");

  // 4. Enrollment & Fee / Scholarship
  const [programFee, setProgramFee] = useState("0");
  const [discountOrScholarship, setDiscountOrScholarship] = useState("None");
  const [amountPaid, setAmountPaid] = useState("0");
  const [paymentMode, setPaymentMode] =
    useState<(typeof SSP_PAYMENT_MODES)[number]>("UPI");
  const [transactionRef, setTransactionRef] = useState("");
  const [counselorName, setCounselorName] = useState(currentUserName);
  const [batchStartDate, setBatchStartDate] = useState("");

  // 5. Media & Verification
  const [photoDataUrl, setPhotoDataUrl] = useState("");
  const [studentSignatureDataUrl, setStudentSignatureDataUrl] = useState("");
  const [guardianSignatureDataUrl, setGuardianSignatureDataUrl] = useState("");
  const [documentDataUrl, setDocumentDataUrl] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [declarationConsent, setDeclarationConsent] = useState(false);
  const [termsRefundConsent, setTermsRefundConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [createdRef, setCreatedRef] = useState("");

  function handleDocumentChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setErrorMsg("ID/Resume document must be under 3 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDocumentDataUrl(String(reader.result || ""));
      setDocumentName(file.name);
      setErrorMsg("");
    };
    reader.readAsDataURL(file);
  }

  function resetForm() {
    setStep(0);
    setFullName("");
    setDob("");
    setPhone("");
    setWhatsapp("");
    setEmail("");
    setPermanentAddress("");
    setPinCode("");
    setAadhaarOrRegNo("");
    setCollegeOrSchool("");
    setDepartment("");
    setYearOrBatch("");
    setQualification("");
    setCareerGoal("");
    setAgeGroup("adult_18_plus");
    setGuardianName("");
    setGuardianPhone("");
    setEmergencyContact("");
    setProgramFee("0");
    setDiscountOrScholarship("None");
    setAmountPaid("0");
    setTransactionRef("");
    setBatchStartDate("");
    setPhotoDataUrl("");
    setStudentSignatureDataUrl("");
    setGuardianSignatureDataUrl("");
    setDocumentDataUrl("");
    setDocumentName("");
    setDeclarationConsent(false);
    setTermsRefundConsent(false);
    setFieldErrors({});
    setErrorMsg("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setFieldErrors({});
    setCreatedRef("");

    try {
      const res = await fetch("/api/team/ssp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          dob,
          gender,
          bloodGroup,
          phone,
          whatsapp,
          email,
          currentCity,
          permanentAddress,
          pinCode,
          aadhaarOrRegNo,
          collegeOrSchool,
          department,
          yearOrBatch,
          qualification,
          sspTrack,
          careerGoal,
          ageGroup,
          guardianName,
          guardianRelation,
          guardianPhone,
          emergencyContact,
          programFee,
          discountOrScholarship,
          amountPaid,
          paymentMode,
          transactionRef,
          counselorName,
          batchStartDate,
          photoDataUrl,
          studentSignatureDataUrl,
          guardianSignatureDataUrl,
          documentDataUrl,
          documentName,
          declarationConsent,
          termsRefundConsent,
        }),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string[]>;
        referenceId?: string;
        record?: ClientSspRecord;
      };

      if (!res.ok || !json.ok || !json.record) {
        setErrorMsg(
          json.error || "Please check all required fields across the tabs."
        );
        if (json.fieldErrors) {
          setFieldErrors(json.fieldErrors);
        }
        return;
      }

      onSspCreated(json.record);
      setCreatedRef(json.referenceId || json.record.referenceId);
      resetForm();
    } catch {
      setErrorMsg("Network error while submitting SSP onboarding.");
    } finally {
      setSubmitting(false);
    }
  }

  const getFieldError = (key: string) => fieldErrors[key]?.[0];

  return (
    <div className="space-y-4">
      {/* Sub-navigation */}
      <div className="flex gap-1.5 rounded-2xl border border-[#E2E8F0] bg-white p-2">
        <button
          type="button"
          onClick={() => setMode("form")}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
            mode === "form"
              ? "bg-[#192952] text-white"
              : "text-[#475569] hover:bg-[#F7F9FC]"
          }`}
        >
          <GraduationCap className="h-4 w-4" />
          SSP Onboard Form
        </button>
        <button
          type="button"
          onClick={() => setMode("list")}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
            mode === "list"
              ? "bg-[#192952] text-white"
              : "text-[#475569] hover:bg-[#F7F9FC]"
          }`}
        >
          <Users className="h-4 w-4" />
          Onboarded ({sspRecords.length})
        </button>
      </div>

      {createdRef && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="font-bold">
              Student onboarded to SSP! Reference ID:{" "}
              <span className="font-mono">{createdRef}</span>
            </p>
            <p className="mt-0.5 text-emerald-800">
              Student photo, digital signature, and onboarding details have been
              saved. View them under the &ldquo;Onboarded&rdquo; tab.
            </p>
          </div>
        </div>
      )}

      {mode === "form" ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Step Tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {STEP_TABS.map((tab, idx) => {
              const active = step === idx;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setStep(idx as SspStepIndex)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-[#3558F7] bg-[#3558F7] text-white shadow-2xs"
                      : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-4 shadow-2xs sm:p-6">
            {/* TAB 1: Personal, Identity & Address */}
            {step === 0 && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-base font-bold text-[#192952]">
                    Personal, Identity & Address Details
                  </h3>
                  <p className="text-xs text-[#475569]">
                    Required student identity and contact details for SSP enrollment.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className={labelClassName}>Student Full Name *</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full legal name"
                      className={inputClassName}
                    />
                    {getFieldError("fullName") && (
                      <p className="mt-1 text-xs text-rose-600">
                        {getFieldError("fullName")}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className={labelClassName}>Date of Birth *</label>
                    <input
                      type="date"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className={inputClassName}
                    />
                    {getFieldError("dob") && (
                      <p className="mt-1 text-xs text-rose-600">
                        {getFieldError("dob")}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                  <div>
                    <label className={labelClassName}>Gender *</label>
                    <select
                      value={gender}
                      onChange={(e) =>
                        setGender(e.target.value as (typeof SSP_GENDERS)[number])
                      }
                      className={inputClassName}
                    >
                      {SSP_GENDERS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClassName}>Blood Group</label>
                    <select
                      value={bloodGroup}
                      onChange={(e) =>
                        setBloodGroup(
                          e.target.value as (typeof SSP_BLOOD_GROUPS)[number]
                        )
                      }
                      className={inputClassName}
                    >
                      {SSP_BLOOD_GROUPS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className={labelClassName}>
                      Aadhaar Last-4 / Reg No *
                    </label>
                    <input
                      type="text"
                      value={aadhaarOrRegNo}
                      onChange={(e) => setAadhaarOrRegNo(e.target.value)}
                      placeholder="e.g. 4821 or REG-104"
                      className={inputClassName}
                    />
                    {getFieldError("aadhaarOrRegNo") && (
                      <p className="mt-1 text-xs text-rose-600">
                        {getFieldError("aadhaarOrRegNo")}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <div>
                    <label className={labelClassName}>Phone Number *</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className={inputClassName}
                    />
                    {getFieldError("phone") && (
                      <p className="mt-1 text-xs text-rose-600">
                        {getFieldError("phone")}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className={labelClassName}>WhatsApp Number</label>
                    <input
                      type="tel"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="Same as phone if blank"
                      className={inputClassName}
                    />
                  </div>
                  <div>
                    <label className={labelClassName}>Email Address *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@email.com"
                      className={inputClassName}
                    />
                    {getFieldError("email") && (
                      <p className="mt-1 text-xs text-rose-600">
                        {getFieldError("email")}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className={labelClassName}>Current City *</label>
                    <input
                      type="text"
                      value={currentCity}
                      onChange={(e) => setCurrentCity(e.target.value)}
                      className={inputClassName}
                    />
                  </div>
                  <div>
                    <label className={labelClassName}>PIN Code *</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      placeholder="635109"
                      className={inputClassName}
                    />
                    {getFieldError("pinCode") && (
                      <p className="mt-1 text-xs text-rose-600">
                        {getFieldError("pinCode")}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className={labelClassName}>Permanent Address *</label>
                  <textarea
                    rows={2}
                    value={permanentAddress}
                    onChange={(e) => setPermanentAddress(e.target.value)}
                    placeholder="Door no, street, locality, district, state"
                    className={inputClassName}
                  />
                  {getFieldError("permanentAddress") && (
                    <p className="mt-1 text-xs text-rose-600">
                      {getFieldError("permanentAddress")}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: Academic & Career */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-base font-bold text-[#192952]">
                    Academic & Pathway Selection
                  </h3>
                  <p className="text-xs text-[#475569]">
                    Institution background and Student Pathway Program track.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className={labelClassName}>
                      College / School Name *
                    </label>
                    <input
                      type="text"
                      value={collegeOrSchool}
                      onChange={(e) => setCollegeOrSchool(e.target.value)}
                      className={inputClassName}
                    />
                    {getFieldError("collegeOrSchool") && (
                      <p className="mt-1 text-xs text-rose-600">
                        {getFieldError("collegeOrSchool")}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className={labelClassName}>
                      Department / Stream *
                    </label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. CSE, IT, BCA, Commerce"
                      className={inputClassName}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className={labelClassName}>
                      Current Year / Batch *
                    </label>
                    <input
                      type="text"
                      value={yearOrBatch}
                      onChange={(e) => setYearOrBatch(e.target.value)}
                      placeholder="e.g. 3rd Year / 2026 Passout"
                      className={inputClassName}
                    />
                  </div>
                  <div>
                    <label className={labelClassName}>Qualification *</label>
                    <input
                      type="text"
                      value={qualification}
                      onChange={(e) => setQualification(e.target.value)}
                      placeholder="e.g. B.E / B.Tech / B.Sc"
                      className={inputClassName}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClassName}>
                    SSP Pathway / Program Track *
                  </label>
                  <select
                    value={sspTrack}
                    onChange={(e) => setSspTrack(e.target.value)}
                    className={inputClassName}
                  >
                    {programsData.map((p) => (
                      <option key={p.id} value={p.title}>
                        {p.title} ({p.category})
                      </option>
                    ))}
                    <option value="SSP Career Foundation & Placement">
                      SSP Career Foundation & Placement
                    </option>
                    <option value="SSP Simulated Internship Track">
                      SSP Simulated Internship Track
                    </option>
                  </select>
                </div>

                <div>
                  <label className={labelClassName}>
                    Career Goal / Target Role
                  </label>
                  <textarea
                    rows={3}
                    value={careerGoal}
                    onChange={(e) => setCareerGoal(e.target.value)}
                    placeholder="Target job roles, higher studies, or internship expectations..."
                    className={inputClassName}
                  />
                </div>
              </div>
            )}

            {/* TAB 3: Guardian & Emergency */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-base font-bold text-[#192952]">
                    Guardian & Emergency Contact
                  </h3>
                  <p className="text-xs text-[#475569]">
                    Under-18 learners require guardian contact and guardian
                    signature in Step 5.
                  </p>
                </div>

                <div>
                  <label className={labelClassName}>Learner Age Group *</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAgeGroup("adult_18_plus")}
                      className={`rounded-xl border p-3 text-left text-xs font-semibold transition ${
                        ageGroup === "adult_18_plus"
                          ? "border-[#3558F7] bg-[#EEF3FF] text-[#2445DF]"
                          : "border-[#E2E8F0] bg-white text-[#475569]"
                      }`}
                    >
                      18 Years or Above
                    </button>
                    <button
                      type="button"
                      onClick={() => setAgeGroup("under_18")}
                      className={`rounded-xl border p-3 text-left text-xs font-semibold transition ${
                        ageGroup === "under_18"
                          ? "border-[#3558F7] bg-[#EEF3FF] text-[#2445DF]"
                          : "border-[#E2E8F0] bg-white text-[#475569]"
                      }`}
                    >
                      Under 18 (Minor)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <div>
                    <label className={labelClassName}>
                      Parent / Guardian Name{" "}
                      {ageGroup === "under_18" ? "*" : ""}
                    </label>
                    <input
                      type="text"
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      className={inputClassName}
                    />
                    {getFieldError("guardianName") && (
                      <p className="mt-1 text-xs text-rose-600">
                        {getFieldError("guardianName")}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className={labelClassName}>Relation</label>
                    <input
                      type="text"
                      value={guardianRelation}
                      onChange={(e) => setGuardianRelation(e.target.value)}
                      placeholder="Mother / Father / Guardian"
                      className={inputClassName}
                    />
                  </div>
                  <div>
                    <label className={labelClassName}>
                      Guardian Phone {ageGroup === "under_18" ? "*" : ""}
                    </label>
                    <input
                      type="tel"
                      value={guardianPhone}
                      onChange={(e) => setGuardianPhone(e.target.value)}
                      className={inputClassName}
                    />
                    {getFieldError("guardianPhone") && (
                      <p className="mt-1 text-xs text-rose-600">
                        {getFieldError("guardianPhone")}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className={labelClassName}>
                    Emergency Contact (Name & Phone) *
                  </label>
                  <input
                    type="text"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    placeholder="e.g. Ramesh (Father) - 9876500000"
                    className={inputClassName}
                  />
                  {getFieldError("emergencyContact") && (
                    <p className="mt-1 text-xs text-rose-600">
                      {getFieldError("emergencyContact")}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: Enrollment & Fee */}
            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-base font-bold text-[#192952]">
                    Enrollment, Fee & Batch Details
                  </h3>
                  <p className="text-xs text-[#475569]">
                    Track program fees, scholarship discounts, payment mode, and
                    counselor attribution.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <div>
                    <label className={labelClassName}>Program Fee (INR)</label>
                    <input
                      type="text"
                      value={programFee}
                      onChange={(e) => setProgramFee(e.target.value)}
                      className={inputClassName}
                    />
                  </div>
                  <div>
                    <label className={labelClassName}>
                      Discount / Scholarship
                    </label>
                    <input
                      type="text"
                      value={discountOrScholarship}
                      onChange={(e) => setDiscountOrScholarship(e.target.value)}
                      placeholder="e.g. Merit 20% or None"
                      className={inputClassName}
                    />
                  </div>
                  <div>
                    <label className={labelClassName}>Amount Paid (INR)</label>
                    <input
                      type="text"
                      value={amountPaid}
                      onChange={(e) => setAmountPaid(e.target.value)}
                      className={inputClassName}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className={labelClassName}>Payment Mode</label>
                    <select
                      value={paymentMode}
                      onChange={(e) =>
                        setPaymentMode(
                          e.target.value as (typeof SSP_PAYMENT_MODES)[number]
                        )
                      }
                      className={inputClassName}
                    >
                      {SSP_PAYMENT_MODES.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClassName}>
                      Transaction / UTR / Receipt Ref
                    </label>
                    <input
                      type="text"
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      placeholder="UPI Ref or Receipt No"
                      className={inputClassName}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className={labelClassName}>
                      Counselor / Referral Name *
                    </label>
                    <input
                      type="text"
                      value={counselorName}
                      onChange={(e) => setCounselorName(e.target.value)}
                      className={inputClassName}
                    />
                  </div>
                  <div>
                    <label className={labelClassName}>Batch Start Date</label>
                    <input
                      type="date"
                      value={batchStartDate}
                      onChange={(e) => setBatchStartDate(e.target.value)}
                      className={inputClassName}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: Photo Upload, Digital Signature Tab & Approvals */}
            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <h3 className="font-display text-base font-bold text-[#192952]">
                    Photo Upload, Digital Signature & Approvals
                  </h3>
                  <p className="text-xs text-[#475569]">
                    Media files upload to your Google Drive folder and link
                    automatically in the SSP Onboarding Google Sheet.
                  </p>
                </div>

                <PhotoCaptureField
                  value={photoDataUrl}
                  onChange={setPhotoDataUrl}
                  error={getFieldError("photoDataUrl")}
                />

                <SignaturePadField
                  label="Student Digital Signature"
                  required
                  value={studentSignatureDataUrl}
                  onChange={setStudentSignatureDataUrl}
                  error={getFieldError("studentSignatureDataUrl")}
                />

                {ageGroup === "under_18" && (
                  <SignaturePadField
                    label="Parent / Guardian Digital Signature (Required for Under-18)"
                    required
                    value={guardianSignatureDataUrl}
                    onChange={setGuardianSignatureDataUrl}
                    error={getFieldError("guardianSignatureDataUrl")}
                  />
                )}

                <div>
                  <label className={labelClassName}>
                    ID Card / Resume Upload (Optional — PDF or Image, max 3 MB)
                  </label>
                  <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F7F9FC] px-4 py-3 text-xs font-medium text-[#192952] hover:bg-slate-100">
                    <span className="flex items-center gap-2">
                      <FileUp className="h-4 w-4 text-[#3558F7]" />
                      {documentName || "Choose Student ID Card or Resume"}
                    </span>
                    <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#3558F7] shadow-2xs">
                      Browse
                    </span>
                    <input
                      type="file"
                      accept=".pdf,image/*"
                      onChange={handleDocumentChange}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="space-y-2.5 rounded-2xl border border-[#E2E8F0] bg-[#F7F9FC] p-3.5 text-xs text-[#1E293B]">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={declarationConsent}
                      onChange={(e) => setDeclarationConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#3558F7]"
                    />
                    <span>
                      <strong>Student Declaration:</strong> I confirm all
                      details, photo, and signature provided above are true and
                      consent to IXHUB / Innovexa Hub onboarding processing.
                    </span>
                  </label>
                  {getFieldError("declarationConsent") && (
                    <p className="text-xs text-rose-600">
                      {getFieldError("declarationConsent")}
                    </p>
                  )}

                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={termsRefundConsent}
                      onChange={(e) => setTermsRefundConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#3558F7]"
                    />
                    <span>
                      <strong>Terms & Refund Policy:</strong> I acknowledge the
                      SSP program attendance, code-of-conduct, and fee/refund
                      policy explained during onboarding.
                    </span>
                  </label>
                  {getFieldError("termsRefundConsent") && (
                    <p className="text-xs text-rose-600">
                      {getFieldError("termsRefundConsent")}
                    </p>
                  )}
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                {errorMsg}
              </div>
            )}

            {/* Step Navigation Footer */}
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#F1F5F9] pt-4">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1) as SspStepIndex)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#CBD5E1] px-4 py-2.5 text-xs font-semibold text-[#475569] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>

              {step < 4 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(4, s + 1) as SspStepIndex)}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#192952] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#111D3B]"
                >
                  Next Step
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#3558F7] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#2445DF] disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {submitting ? "Submitting SSP..." : "Complete SSP Onboarding"}
                </button>
              )}
            </div>
          </div>
        </form>
      ) : sspRecords.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center">
          <p className="font-display text-base font-semibold text-[#192952]">
            No SSP students onboarded yet
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Submit the SSP Onboarding form to capture student photos, digital
            signatures, and fee records.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sspRecords.map((rec) => {
            const toMediaHref = (raw: string) =>
              raw && raw.startsWith("http")
                ? `/api/team/media?url=${encodeURIComponent(raw)}`
                : raw;
            const photoSrc = toMediaHref(rec.photoUrl);
            const studentSigHref = toMediaHref(rec.studentSignatureUrl);
            const guardianSigHref = toMediaHref(rec.guardianSignatureUrl);
            const docHref = toMediaHref(rec.documentUrl);

            return (
              <article
                key={rec.referenceId}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-2xs"
              >
                <div className="flex items-start gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F7F9FC]">
                    {photoSrc &&
                    (photoSrc.startsWith("data:image") ||
                      photoSrc.startsWith("/api/team/media")) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={photoSrc}
                        alt={rec.fullName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#3558F7]">
                        <UserCheck className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#3558F7]">
                        {rec.referenceId}
                      </span>
                      <span className="text-[11px] text-[#475569]">
                        {formatShortDate(rec.timestamp)}
                      </span>
                    </div>
                    <h3 className="mt-0.5 font-display text-base font-bold text-[#192952]">
                      {rec.fullName}
                    </h3>
                    <p className="text-xs text-[#475569]">
                      {rec.sspTrack} · {rec.collegeOrSchool}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <StatusBadge
                        label={`Paid: ₹${rec.amountPaid || "0"} (${rec.paymentMode})`}
                        tone="green"
                      />
                      <StatusBadge
                        label={`Counselor: ${rec.counselorName}`}
                        tone="blue"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 border-t border-[#F1F5F9] pt-2.5 text-xs">
                  {rec.photoUrl && rec.photoUrl.startsWith("http") && (
                    <a
                      href={photoSrc}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#F2F5FA] px-2.5 py-1 font-semibold text-[#192952]"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-[#3558F7]" />
                      Photo (Private)
                    </a>
                  )}
                  {studentSigHref && (
                    <a
                      href={studentSigHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#F2F5FA] px-2.5 py-1 font-semibold text-[#192952]"
                    >
                      <PenTool className="h-3.5 w-3.5 text-[#3558F7]" />
                      Student Signature
                    </a>
                  )}
                  {guardianSigHref && (
                    <a
                      href={guardianSigHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#F2F5FA] px-2.5 py-1 font-semibold text-[#192952]"
                    >
                      <PenTool className="h-3.5 w-3.5 text-teal-600" />
                      Guardian Signature
                    </a>
                  )}
                  {rec.documentUrl && rec.documentUrl.startsWith("http") && (
                    <a
                      href={docHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#F2F5FA] px-2.5 py-1 font-semibold text-[#192952]"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-[#3558F7]" />
                      ID / Resume
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
