"use client";

import { useState, useEffect } from "react";
import { ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { programsData } from "@/data/programs";
import { trackEvent } from "@/components/analytics/AnalyticsTracker";
import { parseEnquiryPayload } from "@/lib/validation/enquiries";
import {
  FieldWrapper,
  FormSubmissionBanner,
  ResumeUploadField,
  ConsentCheckbox,
  inputClassName,
  useResumeCapability,
} from "@/components/forms/FormFieldPrimitives";

const interestAreas = [
  "Career-Focused Courses & Skill Development",
  "Internships & Practical Projects",
  "Career Guidance & Mentorship",
  "Placement Readiness & Interview Prep",
  "Class 11–12 Career Pathways (Future Initiative)",
];

export function StudentEnquiryForm({
  initialProgram = "",
  sourcePage = "/for-students",
}: {
  initialProgram?: string;
  sourcePage?: string;
}) {
  const resumeCap = useResumeCapability();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [organization, setOrganization] = useState("");
  const [qualification, setQualification] = useState("");
  const [areaOfInterest, setAreaOfInterest] = useState(interestAreas[0]);
  const [programInterested, setProgramInterested] = useState(
    initialProgram || programsData[0].title
  );
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [message, setMessage] = useState("");
  const [ageGroup, setAgeGroup] = useState<"adult_18_plus" | "under_18">(
    "adult_18_plus"
  );
  const [guardianName, setGuardianName] = useState("");
  const [guardianContact, setGuardianContact] = useState("");
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [referenceId, setReferenceId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (initialProgram) {
      setProgramInterested(initialProgram);
    }
  }, [initialProgram]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage("");
    setFieldErrors({});

    const payload = {
      enquiryType: "student" as const,
      fullName,
      email,
      phone,
      organization,
      qualification,
      areaOfInterest,
      programInterested,
      portfolioUrl,
      message,
      ageGroup,
      guardianName,
      guardianContact,
      guardianConsent,
      consent,
      honeypot,
      sourcePage,
    };

    const clientCheck = parseEnquiryPayload(payload);
    if (!clientCheck.success) {
      setStatus("error");
      setErrorMessage(clientCheck.error);
      setFieldErrors(clientCheck.fieldErrors);
      return;
    }

    try {
      let response: Response;
      if (resumeFile && resumeCap.enabled) {
        const fd = new FormData();
        fd.append("payload", JSON.stringify(payload));
        fd.append("resume", resumeFile);
        response = await fetch("/api/enquiries", { method: "POST", body: fd });
      } else {
        response = await fetch("/api/enquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const data = await response.json();
      if (!response.ok || !data.ok) {
        setStatus("error");
        setErrorMessage(data.error || "Please check the highlighted fields.");
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }

      setStatus("success");
      setReferenceId(data.referenceId || "");
      trackEvent("student_form_submit", {
        program: programInterested,
        ageGroup,
      });

      setFullName("");
      setEmail("");
      setPhone("");
      setOrganization("");
      setQualification("");
      setPortfolioUrl("");
      setMessage("");
      setGuardianName("");
      setGuardianContact("");
      setGuardianConsent(false);
      setConsent(false);
      setResumeFile(null);
    } catch {
      setStatus("error");
      setErrorMessage("Network error while submitting. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <FormSubmissionBanner
        status={status}
        referenceId={referenceId}
        errorMessage={errorMessage}
      />

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="student-website">Website</label>
        <input
          id="student-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {/* Age / Guardian Gate */}
      <div className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-4">
        <div className="text-xs font-bold tracking-wider uppercase text-[#192952]">
          Applicant Age Confirmation
        </div>
        <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:gap-5">
          <label className="flex items-center gap-2 text-sm text-[#192952]">
            <input
              type="radio"
              name="student-age-group"
              checked={ageGroup === "adult_18_plus"}
              onChange={() => {
                setAgeGroup("adult_18_plus");
                setGuardianConsent(false);
              }}
              className="h-4 w-4 text-[#3558F7]"
            />
            <span>I am 18 years or older</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-[#192952]">
            <input
              type="radio"
              name="student-age-group"
              checked={ageGroup === "under_18"}
              onChange={() => setAgeGroup("under_18")}
              className="h-4 w-4 text-[#3558F7]"
            />
            <span>Under 18 (School / Class 11–12 applicant)</span>
          </label>
        </div>

        {ageGroup === "under_18" && (
          <div className="mt-4 space-y-4 rounded-md border border-[#3558F7]/30 bg-white p-4">
            <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#475569]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3558F7]" />
              <span>
                <strong>Guardian Consent Required:</strong> Before collecting
                personal information from applicants under 18, parent or legal
                guardian details and explicit consent are required.
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FieldWrapper
                id="student-guardian-name"
                label="Parent / Guardian Full Name"
                required
                error={fieldErrors.guardianName?.[0]}
              >
                <input
                  id="student-guardian-name"
                  type="text"
                  required
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  className={inputClassName}
                  placeholder="Parent or guardian name"
                />
              </FieldWrapper>
              <FieldWrapper
                id="student-guardian-contact"
                label="Parent / Guardian Email or Phone"
                required
                error={fieldErrors.guardianContact?.[0]}
              >
                <input
                  id="student-guardian-contact"
                  type="text"
                  required
                  value={guardianContact}
                  onChange={(e) => setGuardianContact(e.target.value)}
                  className={inputClassName}
                  placeholder="Guardian email or phone"
                />
              </FieldWrapper>
            </div>
            <ConsentCheckbox
              id="student-guardian-consent"
              checked={guardianConsent}
              onChange={setGuardianConsent}
              error={fieldErrors.guardianConsent?.[0]}
              label="I am the parent or legal guardian of the applicant and explicitly consent to Innovexa Hub reviewing this enquiry."
            />
          </div>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper
          id="student-full-name"
          label="Full Name"
          required
          error={fieldErrors.fullName?.[0]}
        >
          <input
            id="student-full-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClassName}
            placeholder="Your full name"
          />
        </FieldWrapper>

        <FieldWrapper
          id="student-email"
          label="Email Address"
          required
          error={fieldErrors.email?.[0]}
        >
          <input
            id="student-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClassName}
            placeholder="you@example.com"
          />
        </FieldWrapper>

        <FieldWrapper
          id="student-phone"
          label="Phone / WhatsApp Number"
          required
          error={fieldErrors.phone?.[0]}
        >
          <input
            id="student-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClassName}
            placeholder="+91 ..."
          />
        </FieldWrapper>

        <FieldWrapper
          id="student-org"
          label="College / School / Organisation"
          required
          error={fieldErrors.organization?.[0]}
        >
          <input
            id="student-org"
            type="text"
            required
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            className={inputClassName}
            placeholder="Institution or current organisation"
          />
        </FieldWrapper>

        <FieldWrapper
          id="student-qual"
          label="Degree / Class / Qualification"
          required
          error={fieldErrors.qualification?.[0]}
        >
          <input
            id="student-qual"
            type="text"
            required
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            className={inputClassName}
            placeholder="e.g. B.E. CSE Final Year, B.Sc, Class 12"
          />
        </FieldWrapper>

        <FieldWrapper
          id="student-interest"
          label="Area of Interest"
          required
          error={fieldErrors.areaOfInterest?.[0]}
        >
          <select
            id="student-interest"
            value={areaOfInterest}
            onChange={(e) => setAreaOfInterest(e.target.value)}
            className={inputClassName}
          >
            {interestAreas.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </FieldWrapper>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper
          id="student-program"
          label="Course or Programme Interested In"
          required
          error={fieldErrors.programInterested?.[0]}
        >
          <select
            id="student-program"
            value={programInterested}
            onChange={(e) => setProgramInterested(e.target.value)}
            className={inputClassName}
          >
            {programsData.map((p) => (
              <option key={p.id} value={p.title}>
                {p.title}
              </option>
            ))}
            <option value="General Career Guidance & Mentorship">
              General Career Guidance &amp; Mentorship
            </option>
          </select>
        </FieldWrapper>

        <FieldWrapper
          id="student-portfolio"
          label="GitHub / LinkedIn / Portfolio URL"
          error={fieldErrors.portfolioUrl?.[0]}
        >
          <input
            id="student-portfolio"
            type="url"
            value={portfolioUrl}
            onChange={(e) => setPortfolioUrl(e.target.value)}
            className={inputClassName}
            placeholder="https://github.com/..."
          />
        </FieldWrapper>
      </div>

      <ResumeUploadField
        id="student-resume"
        capability={resumeCap}
        file={resumeFile}
        onFileChange={setResumeFile}
      />

      <FieldWrapper
        id="student-message"
        label="Career Goals or Questions"
        error={fieldErrors.message?.[0]}
      >
        <textarea
          id="student-message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={inputClassName}
          placeholder="Tell us about your current background and what you want to achieve."
        />
      </FieldWrapper>

      <ConsentCheckbox
        id="student-consent"
        checked={consent}
        onChange={setConsent}
        error={fieldErrors.consent?.[0]}
      />

      <button
        type="submit"
        disabled={status === "submitting"}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#3558F7] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#2445DF] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {status === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Submitting Enquiry...</span>
          </>
        ) : (
          <>
            <span>Start Your Career Journey</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
