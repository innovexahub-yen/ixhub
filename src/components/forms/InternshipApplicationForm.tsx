"use client";

import { useState } from "react";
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

export function InternshipApplicationForm({
  sourcePage = "/for-students",
}: {
  sourcePage?: string;
}) {
  const resumeCap = useResumeCapability();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [college, setCollege] = useState("");
  const [qualification, setQualification] = useState("");
  const [internshipInterest, setInternshipInterest] = useState<
    | "Real Company Internship"
    | "Structured Simulated Internship"
    | "Open to Both Pathways"
  >("Open to Both Pathways");
  const [skillDomain, setSkillDomain] = useState(programsData[0].title);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage("");
    setFieldErrors({});

    const payload = {
      enquiryType: "internship" as const,
      fullName,
      email,
      phone,
      college,
      qualification,
      internshipInterest,
      skillDomain,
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
      trackEvent("internship_application_submit", {
        pathway: internshipInterest,
        domain: skillDomain,
      });

      setFullName("");
      setEmail("");
      setPhone("");
      setCollege("");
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

      <div className="hidden" aria-hidden="true">
        <label htmlFor="intern-website">Website</label>
        <input
          id="intern-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {/* Age / Guardian check */}
      <div className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-4">
        <div className="text-xs font-bold tracking-wider uppercase text-[#192952]">
          Applicant Age Confirmation
        </div>
        <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:gap-5">
          <label className="flex items-center gap-2 text-sm text-[#192952]">
            <input
              type="radio"
              name="intern-age-group"
              checked={ageGroup === "adult_18_plus"}
              onChange={() => {
                setAgeGroup("adult_18_plus");
                setGuardianConsent(false);
              }}
              className="h-4 w-4 text-[#3558F7]"
            />
            <span>18 years or older</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-[#192952]">
            <input
              type="radio"
              name="intern-age-group"
              checked={ageGroup === "under_18"}
              onChange={() => setAgeGroup("under_18")}
              className="h-4 w-4 text-[#3558F7]"
            />
            <span>Under 18 (Guardian consent required)</span>
          </label>
        </div>

        {ageGroup === "under_18" && (
          <div className="mt-4 space-y-4 rounded-md border border-[#3558F7]/30 bg-white p-4">
            <div className="flex items-start gap-2.5 text-xs text-[#475569]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3558F7]" />
              <span>
                Guardian consent is mandatory for applicants under 18.
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FieldWrapper
                id="intern-guardian-name"
                label="Guardian Name"
                required
                error={fieldErrors.guardianName?.[0]}
              >
                <input
                  id="intern-guardian-name"
                  type="text"
                  required
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  className={inputClassName}
                />
              </FieldWrapper>
              <FieldWrapper
                id="intern-guardian-contact"
                label="Guardian Email or Phone"
                required
                error={fieldErrors.guardianContact?.[0]}
              >
                <input
                  id="intern-guardian-contact"
                  type="text"
                  required
                  value={guardianContact}
                  onChange={(e) => setGuardianContact(e.target.value)}
                  className={inputClassName}
                />
              </FieldWrapper>
            </div>
            <ConsentCheckbox
              id="intern-guardian-consent"
              checked={guardianConsent}
              onChange={setGuardianConsent}
              error={fieldErrors.guardianConsent?.[0]}
              label="As parent/legal guardian, I explicitly consent to this internship enquiry."
            />
          </div>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper
          id="intern-name"
          label="Full Name"
          required
          error={fieldErrors.fullName?.[0]}
        >
          <input
            id="intern-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClassName}
            placeholder="Your full name"
          />
        </FieldWrapper>

        <FieldWrapper
          id="intern-email"
          label="Email Address"
          required
          error={fieldErrors.email?.[0]}
        >
          <input
            id="intern-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClassName}
            placeholder="you@example.com"
          />
        </FieldWrapper>

        <FieldWrapper
          id="intern-phone"
          label="Phone Number"
          required
          error={fieldErrors.phone?.[0]}
        >
          <input
            id="intern-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClassName}
            placeholder="+91 ..."
          />
        </FieldWrapper>

        <FieldWrapper
          id="intern-college"
          label="College / Institution"
          required
          error={fieldErrors.college?.[0]}
        >
          <input
            id="intern-college"
            type="text"
            required
            value={college}
            onChange={(e) => setCollege(e.target.value)}
            className={inputClassName}
            placeholder="College or university name"
          />
        </FieldWrapper>

        <FieldWrapper
          id="intern-qual"
          label="Qualification & Year"
          required
          error={fieldErrors.qualification?.[0]}
        >
          <input
            id="intern-qual"
            type="text"
            required
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            className={inputClassName}
            placeholder="e.g. B.Tech IT 3rd Year"
          />
        </FieldWrapper>

        <FieldWrapper
          id="intern-interest"
          label="Internship Interest"
          required
          error={fieldErrors.internshipInterest?.[0]}
        >
          <select
            id="intern-interest"
            value={internshipInterest}
            onChange={(e) =>
              setInternshipInterest(
                e.target.value as typeof internshipInterest
              )
            }
            className={inputClassName}
          >
            <option value="Open to Both Pathways">Open to Both Pathways</option>
            <option value="Real Company Internship">
              Real Company Internship (Partner Coordinated)
            </option>
            <option value="Structured Simulated Internship">
              Structured Simulated Internship (Innovexa Guided)
            </option>
          </select>
        </FieldWrapper>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper
          id="intern-domain"
          label="Preferred Technical Domain"
          required
          error={fieldErrors.skillDomain?.[0]}
        >
          <select
            id="intern-domain"
            value={skillDomain}
            onChange={(e) => setSkillDomain(e.target.value)}
            className={inputClassName}
          >
            {programsData.map((p) => (
              <option key={p.id} value={p.title}>
                {p.title}
              </option>
            ))}
          </select>
        </FieldWrapper>

        <FieldWrapper
          id="intern-portfolio"
          label="GitHub / LinkedIn / Resume Link"
          error={fieldErrors.portfolioUrl?.[0]}
        >
          <input
            id="intern-portfolio"
            type="url"
            value={portfolioUrl}
            onChange={(e) => setPortfolioUrl(e.target.value)}
            className={inputClassName}
            placeholder="https://github.com/..."
          />
        </FieldWrapper>
      </div>

      <ResumeUploadField
        id="intern-resume"
        capability={resumeCap}
        file={resumeFile}
        onFileChange={setResumeFile}
      />

      <FieldWrapper
        id="intern-message"
        label="Projects Built or Availability Notes"
        error={fieldErrors.message?.[0]}
      >
        <textarea
          id="intern-message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={inputClassName}
          placeholder="Briefly share projects you have built or your preferred timeline."
        />
      </FieldWrapper>

      <ConsentCheckbox
        id="intern-consent"
        checked={consent}
        onChange={setConsent}
        error={fieldErrors.consent?.[0]}
      />

      <button
        type="submit"
        disabled={status === "submitting"}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#192952] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#111D3B] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {status === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Submitting Application...</span>
          </>
        ) : (
          <>
            <span>Submit Internship Application</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
