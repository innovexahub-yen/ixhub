import type { ValidatedEnquiry } from "@/lib/validation/enquiries";

export type EmailProviderType = "none" | "resend" | "webhook";

export interface EmailDispatchResult {
  teamNotified: boolean;
  applicantConfirmed: boolean;
  provider: EmailProviderType;
}

interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getApplicantEmailAndName(enquiry: ValidatedEnquiry): {
  email: string;
  name: string;
} {
  switch (enquiry.enquiryType) {
    case "student":
    case "internship":
    case "general":
      return { email: enquiry.email, name: enquiry.fullName };
    case "college":
    case "employer":
      return { email: enquiry.email, name: enquiry.contactPerson };
  }
}

function buildTeamEmail(
  referenceId: string,
  timestampIso: string,
  enquiry: ValidatedEnquiry,
  resumeReference: string
): Omit<EmailMessage, "to"> {
  const lines: string[] = [
    `Reference ID: ${referenceId}`,
    `Submitted At: ${timestampIso}`,
    `Enquiry Type: ${enquiry.enquiryType.toUpperCase()}`,
    `Source Page: ${enquiry.sourcePage || "/"}`,
    "",
  ];

  for (const [key, val] of Object.entries(enquiry)) {
    if (key === "honeypot" || key === "enquiryType" || key === "sourcePage") {
      continue;
    }
    const formatted = Array.isArray(val) ? val.join(", ") : String(val ?? "");
    if (formatted) {
      lines.push(`${key}: ${formatted}`);
    }
  }

  if (resumeReference) {
    lines.push(`Resume Storage Reference: ${resumeReference}`);
  }

  const text = lines.join("\n");
  const html = `
    <div style="font-family: sans-serif; line-height: 1.5; color: #192952;">
      <h2 style="margin-bottom: 8px;">New Innovexa Hub Enquiry (${escapeHtml(
        enquiry.enquiryType
      )})</h2>
      <p style="color: #475569; font-size: 13px;">Reference: <strong>${escapeHtml(
        referenceId
      )}</strong> · ${escapeHtml(timestampIso)}</p>
      <pre style="background:#F7F9FC;padding:14px;border-radius:6px;border:1px solid #E2E8F0;white-space:pre-wrap;">${escapeHtml(
        text
      )}</pre>
    </div>
  `;

  return {
    subject: `[Innovexa Hub] New ${enquiry.enquiryType} enquiry — ${referenceId}`,
    text,
    html,
    replyTo: enquiry.email,
  };
}

function buildApplicantConfirmationEmail(
  referenceId: string,
  enquiry: ValidatedEnquiry
): Omit<EmailMessage, "to"> {
  const { name } = getApplicantEmailAndName(enquiry);
  const text = [
    `Hello ${name},`,
    "",
    "Thank you for reaching out to Innovexa Hub.",
    `We have received your ${enquiry.enquiryType} enquiry (Reference ID: ${referenceId}).`,
    "Our team will review your details and get back to you with relevant next steps.",
    "",
    "Warm regards,",
    "Innovexa Hub Team",
    "Hosur, Tamil Nadu, India",
  ].join("\n");

  const html = `
    <div style="font-family: sans-serif; line-height: 1.6; color: #192952;">
      <h2 style="color: #192952;">We've received your enquiry</h2>
      <p>Hello ${escapeHtml(name)},</p>
      <p>Thank you for connecting with <strong>Innovexa Hub</strong>.</p>
      <p>Your <strong>${escapeHtml(
        enquiry.enquiryType
      )}</strong> submission has been recorded with reference ID <code>${escapeHtml(
    referenceId
  )}</code>. Our team will review your information and follow up with relevant next steps.</p>
      <hr style="border:none;border-top:1px solid #E2E8F0;margin:20px 0;" />
      <p style="font-size:12px;color:#475569;">Innovexa Hub · Bridging the gap between education and employment.</p>
    </div>
  `;

  return {
    subject: `Innovexa Hub — Enquiry Received (${referenceId})`,
    text,
    html,
  };
}

async function sendViaProvider(
  provider: EmailProviderType,
  message: EmailMessage,
  fetchFn: typeof fetch
): Promise<boolean> {
  const from = process.env.EMAIL_FROM?.trim();
  if (!from) return false;

  if (provider === "resend") {
    const apiKey = (
      process.env.RESEND_API_KEY || process.env.EMAIL_API_KEY
    )?.trim();
    if (!apiKey) return false;

    const res = await fetchFn("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        html: message.html,
        reply_to: message.replyTo,
      }),
    });
    return res.ok;
  }

  if (provider === "webhook") {
    const webhookUrl = process.env.EMAIL_WEBHOOK_URL?.trim();
    const webhookSecret = process.env.EMAIL_WEBHOOK_SECRET?.trim();
    if (!webhookUrl) return false;

    const res = await fetchFn(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(webhookSecret ? { "x-webhook-secret": webhookSecret } : {}),
      },
      body: JSON.stringify({ from, ...message }),
    });
    return res.ok;
  }

  return false;
}

export async function dispatchEnquiryEmails(
  params: {
    referenceId: string;
    timestampIso: string;
    enquiry: ValidatedEnquiry;
    resumeReference: string;
  },
  deps: { fetchFn?: typeof fetch } = {}
): Promise<EmailDispatchResult> {
  const configured = (process.env.EMAIL_PROVIDER || "none").trim();
  const provider: EmailProviderType =
    configured === "resend" || configured === "webhook" ? configured : "none";

  if (provider === "none") {
    return { teamNotified: false, applicantConfirmed: false, provider: "none" };
  }

  const fetchFn = deps.fetchFn || fetch;
  const teamEmail = process.env.TEAM_NOTIFICATION_EMAIL?.trim();
  const sendApplicantConfirmation =
    process.env.SEND_APPLICANT_CONFIRMATION === "true";

  let teamNotified = false;
  let applicantConfirmed = false;

  if (teamEmail) {
    const msg = buildTeamEmail(
      params.referenceId,
      params.timestampIso,
      params.enquiry,
      params.resumeReference
    );
    teamNotified = await sendViaProvider(
      provider,
      { to: teamEmail, ...msg },
      fetchFn
    ).catch(() => false);
  }

  if (sendApplicantConfirmation) {
    const { email } = getApplicantEmailAndName(params.enquiry);
    const msg = buildApplicantConfirmationEmail(
      params.referenceId,
      params.enquiry
    );
    applicantConfirmed = await sendViaProvider(
      provider,
      { to: email, ...msg },
      fetchFn
    ).catch(() => false);
  }

  return { teamNotified, applicantConfirmed, provider };
}
