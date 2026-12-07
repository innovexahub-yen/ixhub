"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle, Upload, Info } from "lucide-react";

export interface ResumeCapabilityState {
  loaded: boolean;
  enabled: boolean;
  maxResumeBytes: number;
}

export function useResumeCapability(): ResumeCapabilityState {
  const [state, setState] = useState<ResumeCapabilityState>({
    loaded: false,
    enabled: false,
    maxResumeBytes: 5 * 1024 * 1024,
  });

  useEffect(() => {
    let active = true;
    fetch("/api/enquiries")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setState({
          loaded: true,
          enabled: Boolean(data.resumeUploadEnabled),
          maxResumeBytes: Number(data.maxResumeBytes) || 5 * 1024 * 1024,
        });
      })
      .catch(() => {
        if (!active) return;
        setState((prev) => ({ ...prev, loaded: true, enabled: false }));
      });
    return () => {
      active = false;
    };
  }, []);

  return state;
}

export function FieldWrapper({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-[#192952]"
      >
        {label}{" "}
        {required ? (
          <span className="text-[#3558F7]" aria-hidden="true">
            *
          </span>
        ) : (
          <span className="text-xs font-normal text-[#475569]">(Optional)</span>
        )}
      </label>
      <div className="mt-1.5">{children}</div>
      {hint && !error && (
        <p className="mt-1 text-xs text-[#475569]">{hint}</p>
      )}
      {error && (
        <p role="alert" className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClassName =
  "w-full rounded-md border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#192952] placeholder:text-slate-400 transition-colors focus:border-[#3558F7] focus:outline-none focus:ring-2 focus:ring-[#3558F7]/20";

export function FormSubmissionBanner({
  status,
  referenceId,
  errorMessage,
}: {
  status: "idle" | "submitting" | "success" | "error";
  referenceId?: string;
  errorMessage?: string;
}) {
  if (status === "success") {
    return (
      <div
        role="status"
        className="rounded-lg border border-[#3558F7]/30 bg-[#EEF3FF] p-5 text-[#192952]"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-[#3558F7]"
            aria-hidden="true"
          />
          <div>
            <h4 className="font-display text-base font-bold text-[#192952]">
              Submission Received Successfully
            </h4>
            <p className="mt-1 text-sm text-[#475569]">
              Thank you for reaching out to Innovexa Hub. Our team has recorded
              your enquiry and will follow up with relevant next steps.
            </p>
            {referenceId && (
              <p className="mt-2 text-xs font-semibold text-[#192952]">
                Reference ID:{" "}
                <code className="rounded border border-[#E2E8F0] bg-white px-2 py-0.5 text-[#3558F7]">
                  {referenceId}
                </code>
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (status === "error" && errorMessage) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800"
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="text-sm font-medium">{errorMessage}</div>
        </div>
      </div>
    );
  }

  return null;
}

export function ResumeUploadField({
  id,
  capability,
  file,
  onFileChange,
}: {
  id: string;
  capability: ResumeCapabilityState;
  file: File | null;
  onFileChange: (file: File | null) => void;
}) {
  if (!capability.loaded) {
    return (
      <div className="rounded-md border border-[#E2E8F0] bg-[#F7F9FC] p-3.5 text-xs text-[#475569]">
        Checking secure resume upload availability...
      </div>
    );
  }

  if (!capability.enabled) {
    return (
      <div className="rounded-md border border-[#CBD5E1] bg-[#F7F9FC] p-3.5 text-xs leading-relaxed text-[#192952]">
        <div className="flex items-start gap-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3558F7]" />
          <div>
            <span className="font-bold">
              Resume upload is temporarily unavailable
            </span>{" "}
            while private file storage is being configured. Please include your
            GitHub, LinkedIn, or portfolio URL above, or share your resume when
            our team contacts you.
          </div>
        </div>
      </div>
    );
  }

  return (
    <FieldWrapper
      id={id}
      label="Resume Upload (PDF, DOC, DOCX · Max 5 MB)"
      hint="Stored in private access-controlled storage. Never exposed publicly."
    >
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center justify-between gap-3 rounded-md border border-dashed border-[#CBD5E1] bg-[#F7F9FC] px-4 py-3 text-sm transition-colors hover:border-[#3558F7] hover:bg-white"
      >
        <span className="flex items-center gap-2.5 truncate text-[#475569]">
          <Upload className="h-4 w-4 shrink-0 text-[#3558F7]" />
          <span className="truncate">
            {file ? file.name : "Choose a PDF, DOC, or DOCX file"}
          </span>
        </span>
        {file && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onFileChange(null);
            }}
            className="text-xs font-semibold text-red-600 hover:underline"
          >
            Remove
          </button>
        )}
        <input
          id={id}
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          onChange={(e) => onFileChange(e.target.files?.[0] || null)}
        />
      </label>
    </FieldWrapper>
  );
}

export function ConsentCheckbox({
  id,
  checked,
  onChange,
  error,
  label,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
  label?: string;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="flex items-start gap-3 text-xs leading-relaxed text-[#475569]"
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#CBD5E1] text-[#3558F7] focus:ring-[#3558F7]"
        />
        <span>
          {label ||
            "I consent to Innovexa Hub collecting and processing the submitted information to respond to my enquiry, in accordance with the"}{" "}
          {!label && (
            <>
              <Link
                href="/privacy-policy"
                className="font-semibold text-[#3558F7] underline"
              >
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link
                href="/terms"
                className="font-semibold text-[#3558F7] underline"
              >
                Terms &amp; Conditions
              </Link>
              .
            </>
          )}
        </span>
      </label>
      {error && (
        <p role="alert" className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
