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

const roles = [
  "Student / Learner",
  "Parent / Guardian",
  "College / University",
  "Employer / Recruiter",
  "Other",
] as const;

export function GeneralContactForm({
  sourcePage = "/contact",
}: {
  sourcePage?: string;
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [audienceRole, setAudienceRole] =
    useState<(typeof roles)[number]>("Student / Learner");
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
      enquiryType: "general" as const,
      fullName,
      email,
      phone,
      audienceRole,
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
      trackEvent("contact_enquiry_submit", { role: audienceRole });

      setFullName("");
      setEmail("");
      setPhone("");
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
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper
          id="contact-name"
          label="Full Name"
          required
          error={fieldErrors.fullName?.[0]}
        >
          <input
            id="contact-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClassName}
            placeholder="Your full name"
          />
        </FieldWrapper>

        <FieldWrapper
          id="contact-email"
          label="Email Address"
          required
          error={fieldErrors.email?.[0]}
        >
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClassName}
            placeholder="you@example.com"
          />
        </FieldWrapper>

        <FieldWrapper
          id="contact-phone"
          label="Phone / WhatsApp Number"
          required
          error={fieldErrors.phone?.[0]}
        >
          <input
            id="contact-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClassName}
            placeholder="+91 ..."
          />
        </FieldWrapper>

        <FieldWrapper
          id="contact-role"
          label="I am reaching out as a"
          required
          error={fieldErrors.audienceRole?.[0]}
        >
          <select
            id="contact-role"
            value={audienceRole}
            onChange={(e) =>
              setAudienceRole(e.target.value as (typeof roles)[number])
            }
            className={inputClassName}
          >
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </FieldWrapper>
      </div>

      <FieldWrapper
        id="contact-message"
        label="How Can We Help?"
        required
        error={fieldErrors.message?.[0]}
      >
        <textarea
          id="contact-message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={inputClassName}
          placeholder="Tell us what you are looking for — courses, internships, campus collaboration, or hiring."
        />
      </FieldWrapper>

      <ConsentCheckbox
        id="contact-consent"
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
            <span>Sending Message...</span>
          </>
        ) : (
          <>
            <span>Send Enquiry</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
