"use client";

import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { trackEvent } from "@/components/analytics/AnalyticsTracker";
import { parseEnquiryPayload } from "@/lib/validation/enquiries";
import {
  FieldWrapper,
  FormSubmissionBanner,
  ConsentCheckbox,
  inputClassName,
} from "@/components/forms/FormFieldPrimitives";

const hiringRequirementOptions = [
  "Entry-Level Full-Time Hiring",
  "Internship-to-Hire Candidates",
  "Pre-Vetted Talent Pipeline Alignment",
  "Hackathon-Based Talent Discovery",
  "Corporate / Workforce Skill Training",
  "Hiring-as-a-Service Exploration",
];

export function EmployerHiringForm({
  sourcePage = "/for-employers",
}: {
  sourcePage?: string;
}) {
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [hiringRequirements, setHiringRequirements] = useState(
    hiringRequirementOptions[0]
  );
  const [skillsOrRoles, setSkillsOrRoles] = useState("");
  const [numberOfPositions, setNumberOfPositions] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");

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
      enquiryType: "employer" as const,
      companyName,
      contactPerson,
      email,
      phone,
      hiringRequirements,
      skillsOrRoles,
      numberOfPositions,
      message,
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
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        setStatus("error");
        setErrorMessage(data.error || "Please check the highlighted fields.");
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }

      setStatus("success");
      setReferenceId(data.referenceId || "");
      trackEvent("employer_enquiry_submit", {
        requirement: hiringRequirements,
      });

      setCompanyName("");
      setContactPerson("");
      setEmail("");
      setPhone("");
      setSkillsOrRoles("");
      setNumberOfPositions("");
      setMessage("");
      setConsent(false);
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
        <label htmlFor="employer-website">Website</label>
        <input
          id="employer-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper
          id="employer-company"
          label="Company Name"
          required
          error={fieldErrors.companyName?.[0]}
        >
          <input
            id="employer-company"
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className={inputClassName}
            placeholder="Company or organisation name"
          />
        </FieldWrapper>

        <FieldWrapper
          id="employer-contact"
          label="Contact Person"
          required
          error={fieldErrors.contactPerson?.[0]}
        >
          <input
            id="employer-contact"
            type="text"
            required
            value={contactPerson}
            onChange={(e) => setContactPerson(e.target.value)}
            className={inputClassName}
            placeholder="Full name & role"
          />
        </FieldWrapper>

        <FieldWrapper
          id="employer-email"
          label="Work Email"
          required
          error={fieldErrors.email?.[0]}
        >
          <input
            id="employer-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClassName}
            placeholder="you@company.com"
          />
        </FieldWrapper>

        <FieldWrapper
          id="employer-phone"
          label="Phone Number"
          required
          error={fieldErrors.phone?.[0]}
        >
          <input
            id="employer-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClassName}
            placeholder="+91 ..."
          />
        </FieldWrapper>

        <FieldWrapper
          id="employer-req"
          label="Hiring Requirement Type"
          required
          error={fieldErrors.hiringRequirements?.[0]}
        >
          <select
            id="employer-req"
            value={hiringRequirements}
            onChange={(e) => setHiringRequirements(e.target.value)}
            className={inputClassName}
          >
            {hiringRequirementOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </FieldWrapper>

        <FieldWrapper
          id="employer-positions"
          label="Number of Positions (if known)"
          error={fieldErrors.numberOfPositions?.[0]}
        >
          <input
            id="employer-positions"
            type="text"
            value={numberOfPositions}
            onChange={(e) => setNumberOfPositions(e.target.value)}
            className={inputClassName}
            placeholder="e.g. 2–5 roles, or exploratory"
          />
        </FieldWrapper>
      </div>

      <FieldWrapper
        id="employer-skills"
        label="Required Skills or Roles"
        required
        error={fieldErrors.skillsOrRoles?.[0]}
      >
        <input
          id="employer-skills"
          type="text"
          required
          value={skillsOrRoles}
          onChange={(e) => setSkillsOrRoles(e.target.value)}
          className={inputClassName}
          placeholder="e.g. Python, Full Stack (React/Node), Data Analytics, Cloud"
        />
      </FieldWrapper>

      <FieldWrapper
        id="employer-message"
        label="Hiring Timeline or Partnership Details"
        error={fieldErrors.message?.[0]}
      >
        <textarea
          id="employer-message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={inputClassName}
          placeholder="Share location preferences, role expectations, or assessment requirements."
        />
      </FieldWrapper>

      <ConsentCheckbox
        id="employer-consent"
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
            <span>Submitting Hiring Enquiry...</span>
          </>
        ) : (
          <>
            <span>Find Your Next Talent</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
