"use client";

import Script from "next/script";
import { siteConfig } from "@/config/site";

declare global {
  interface Window {
    gtag?: (
      command: string,
      targetOrEvent: string,
      params?: Record<string, string | number | boolean>
    ) => void;
    dataLayer?: unknown[];
  }
}

export type AnalyticsEventName =
  | "student_cta_click"
  | "student_form_submit"
  | "internship_application_submit"
  | "college_enquiry_submit"
  | "employer_enquiry_submit"
  | "contact_enquiry_submit"
  | "whatsapp_click"
  | "email_click"
  | "program_explore_click";

const PII_KEYS = new Set([
  "email",
  "phone",
  "whatsapp",
  "name",
  "full_name",
  "fullName",
  "resume",
  "guardianName",
  "guardianEmail",
]);

/**
 * Emits GA4 conversion events while stripping any accidental PII keys.
 */
export function trackEvent(
  eventName: AnalyticsEventName,
  params: Record<string, string | number | boolean> = {}
) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }

  const safeParams: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (!PII_KEYS.has(key)) {
      safeParams[key] = value;
    }
  }

  window.gtag("event", eventName, safeParams);
}

export function AnalyticsScripts() {
  const measurementId = siteConfig.analytics.ga4MeasurementId;
  if (!measurementId) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
          measurementId
        )}`}
        strategy="afterInteractive"
      />
      <Script id="ixhub-ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${measurementId}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}
