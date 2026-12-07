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

const partnershipOptions = [
  "Industry-Aligned Training",
  "Campus Skill Assessments",
  "Internship Programmes",
  "Career Readiness & Mock Interviews",
  "Hackathons & Innovation Challenges",
  "Future Recruitment Infrastructure",
];

export function CollegePartnershipForm({
  sourcePage = "/for-colleges",
}: {
  sourcePage?: string;
}) {
  const [institutionName, setInstitutionName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [designation, setDesignation] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [institutionLocation, setInstitutionLocation] = useState("");
  const [partnershipRequirements, setPartnershipRequirements] = useState<
    string[]
  >(["Industry-Aligned Training"]);
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [referenceId, setReferenceId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const toggleRequirement = (item: string) => {
    setPartnershipRequirements((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage("");
    setFieldErrors({});

    const payload = {
      enquiryType: "college" as const,
      institutionName,
      contactPerson,
      designation,
      email,
      phone,
      institutionLocation,
      partnershipRequirements,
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
      trackEvent("college_enquiry_submit", {
        requirementsCount: partnershipRequirements.length,
      });

      setInstitutionName("");
      setContactPerson("");
      setDesignation("");
      setEmail("");
      setPhone("");
      setInstitutionLocation("");
      setPartnershipRequirements(["Industry-Aligned Training"]);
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
        <label htmlFor="college-website">Website</label>
        <input
          id="college-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper
          id="college-institution"
          label="Institution Name"
          required
          error={fieldErrors.institutionName?.[0]}
        >
          <input
            id="college-institution"
            type="text"
            required
            value={institutionName}
            onChange={(e) => setInstitutionName(e.target.value)}
            className={inputClassName}
            placeholder="College or university name"
          />
        </FieldWrapper>

        <FieldWrapper
          id="college-location"
          label="Institution Location"
          required
          error={fieldErrors.institutionLocation?.[0]}
        >
          <input
            id="college-location"
            type="text"
            required
            value={institutionLocation}
            onChange={(e) => setInstitutionLocation(e.target.value)}
            className={inputClassName}
            placeholder="City, State (e.g. Hosur, Tamil Nadu)"
          />
        </FieldWrapper>

        <FieldWrapper
          id="college-contact"
          label="Contact Person"
          required
          error={fieldErrors.contactPerson?.[0]}
        >
          <input
            id="college-contact"
            type="text"
            required
            value={contactPerson}
            onChange={(e) => setContactPerson(e.target.value)}
            className={inputClassName}
            placeholder="Full name"
          />
        </FieldWrapper>

        <FieldWrapper
          id="college-designation"
          label="Designation"
          required
          error={fieldErrors.designation?.[0]}
        >
          <input
            id="college-designation"
            type="text"
            required
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            className={inputClassName}
            placeholder="e.g. Placement Officer, HOD, Dean"
          />
        </FieldWrapper>

        <FieldWrapper
          id="college-email"
          label="Official Email"
          required
          error={fieldErrors.email?.[0]}
        >
          <input
            id="college-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClassName}
            placeholder="name@institution.edu.in"
          />
        </FieldWrapper>

        <FieldWrapper
          id="college-phone"
          label="Phone Number"
          required
          error={fieldErrors.phone?.[0]}
        >
          <input
            id="college-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClassName}
            placeholder="+91 ..."
          />
        </FieldWrapper>
      </div>

      <div>
        <div className="text-sm font-semibold text-[#192952]">
          Partnership Requirements <span className="text-[#3558F7]">*</span>
        </div>
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
          {partnershipOptions.map((option) => {
            const checked = partnershipRequirements.includes(option);
            return (
              <label
                key={option}
                className={`flex cursor-pointer items-center gap-2.5 rounded-md border px-3.5 py-2.5 text-sm transition-colors ${
                  checked
                    ? "border-[#3558F7] bg-[#EEF3FF] font-semibold text-[#192952]"
                    : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F7F9FC]"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleRequirement(option)}
                  className="h-4 w-4 rounded border-[#CBD5E1] text-[#3558F7]"
                />
                <span>{option}</span>
              </label>
            );
          })}
        </div>
        {fieldErrors.partnershipRequirements?.[0] && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
            {fieldErrors.partnershipRequirements[0]}
          </p>
        )}
      </div>

      <FieldWrapper
        id="college-message"
        label="Additional Context or Cohort Details"
        error={fieldErrors.message?.[0]}
      >
        <textarea
          id="college-message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={inputClassName}
          placeholder="Share target departments, student batch strength, or preferred timelines."
        />
      </FieldWrapper>

      <ConsentCheckbox
        id="college-consent"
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
            <span>Submitting Partnership Enquiry...</span>
          </>
        ) : (
          <>
            <span>Partner With Innovexa Hub</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
