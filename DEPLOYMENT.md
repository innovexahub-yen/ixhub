# Innovexa Hub — Deployment & Operations Guide (`ixhub.in`)

This document outlines everything needed to deploy the Innovexa Hub corporate website to **Vercel** on `ixhub.in`, configure Google Sheets persistence, private resume storage, automated emails, GA4/Search Console, and official branding assets.

---

## 1. Official Brand Logo Replacement

Currently, `<BrandLogo />` (`src/components/brand/BrandLogo.tsx`) renders a clean typographic fallback marked `data-logo-status="pending-official-asset"`.

When the official Innovexa Hub logo assets are ready:
1. Place them in `public/brand/` (for example `public/brand/innovexa-logo-dark.svg` and `public/brand/innovexa-logo-light.svg`).
2. Set `NEXT_PUBLIC_BRAND_LOGO_PATH=/brand/innovexa-logo-dark.svg` and `NEXT_PUBLIC_BRAND_LOGO_DARK_PATH=/brand/innovexa-logo-light.svg` in Vercel environment variables.
3. Update `src/app/icon.tsx` (or replace with `src/app/favicon.ico`) with the official brand mark.

---

## 2. Vercel Deployment & Custom Domain (`ixhub.in`)

1. Push this repository to your private GitHub / GitLab / Bitbucket repository.
2. Import the repository into **Vercel** (Framework Preset: **Next.js**).
3. Configure all required environment variables from `.env.example` under **Project Settings → Environment Variables**.
4. In **Project Settings → Domains**, add:
   - `ixhub.in`
   - `www.ixhub.in` (recommended redirect to `ixhub.in` or vice versa)
5. Configure DNS at your domain registrar as instructed by Vercel:
   - **Apex (`ixhub.in`)**: `A` record pointing to `76.76.21.21` (or current Vercel apex IP shown in the Vercel Domains dashboard).
   - **Subdomain (`www`)**: `CNAME` record pointing to `cname.vercel-dns.com`.
6. Wait for SSL/TLS provisioning (automatic via Let's Encrypt in Vercel) and verify HTTPS enforcement.

---

## 3. Google Sheets & Email Setup

### Option A — Google Apps Script All-in-One (Recommended)

Use [scripts/google-apps-script/Code.gs](scripts/google-apps-script/Code.gs) to automatically create all 5 formatted tabs, store form submissions, and send both team alerts and applicant confirmations using Google Workspace `MailApp`:

1. Create a **private** Google Spreadsheet.
2. Open **Extensions → Apps Script** and paste the contents of `scripts/google-apps-script/Code.gs`.
3. Under **Project Settings (gear icon) → Script Properties**, add:
   - `APPS_SCRIPT_SECRET`: a strong random string
   - `TEAM_NOTIFICATION_EMAIL`: team inbox (defaults to Sheet owner's Gmail/Workspace email if omitted)
   - `SEND_APPLICANT_CONFIRMATION`: `true`
4. Run `setupTables()` once in Apps Script (or reload the Sheet and click **IXHUB Setup → Create / Format All 5 Tables**).
5. Click **Deploy → New deployment → Web app** (`Execute as: Me`, `Who has access: Anyone`) and copy the `/exec` URL.
6. Set `GOOGLE_APPS_SCRIPT_URL` and `GOOGLE_APPS_SCRIPT_SECRET` in `.env.local` / Vercel Environment Variables.

### Option B — Direct Google Sheets Service Account API

1. Create a private Google Spreadsheet restricted to authorised IXHUB administrators.
2. Create these five worksheet tabs (exact names unless overridden via env vars):
   - `Student Enquiries`
   - `Internship Applications`
   - `College Partnerships`
   - `Employer Enquiries`
   - `General Enquiries`
3. Recommended Header Row (`Row 1`) for `Student Enquiries` & `Internship Applications`:
   `Timestamp | Reference ID | Enquiry Type | Full Name | Email | Phone | College / Org | Qualification | Interest / Domain | Program / Pathway | Age / Guardian Info | Portfolio URL | Message | Source Page | Consent | Resume Ref`
4. In Google Cloud Console:
   - Enable the **Google Sheets API**.
   - Create a **Service Account** and generate a JSON key.
   - Share the Google Spreadsheet with the Service Account's `client_email` as **Editor** (never make the spreadsheet public).
5. Set in Vercel:
   - `GOOGLE_SHEETS_SPREADSHEET_ID`
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` (include `-----BEGIN PRIVATE KEY-----...` with `\n` escapes).

---

## 4. Email Provider Setup

`src/lib/server/emailProvider.ts` supports:
- `EMAIL_PROVIDER=resend` (recommended for serverless Next.js on Vercel)
  - Verify your sending domain (`ixhub.in`) in Resend with SPF/DKIM DNS records.
  - Set `RESEND_API_KEY`, `EMAIL_FROM`, `TEAM_NOTIFICATION_EMAIL`, and optionally `SEND_APPLICANT_CONFIRMATION=true`.
- `EMAIL_PROVIDER=webhook`
  - Point `EMAIL_WEBHOOK_URL` and `EMAIL_WEBHOOK_SECRET` to your transactional email bridge or automation workflow.

---

## 5. Private Resume Storage Setup

Resumes are **never** stored inside Google Sheets or `public/`.
- For production on Vercel, configure an **S3-compatible private bucket** (AWS S3 or Cloudflare R2 with **Block Public Access** enabled):
  - `RESUME_STORAGE_PROVIDER=s3`
  - `RESUME_S3_BUCKET`, `RESUME_S3_REGION`, `RESUME_S3_ACCESS_KEY_ID`, `RESUME_S3_SECRET_ACCESS_KEY`, and optionally `RESUME_S3_ENDPOINT`.
- While `RESUME_STORAGE_PROVIDER=none`, forms automatically inform applicants that resume upload is temporarily unavailable and encourage sharing a GitHub/LinkedIn/portfolio URL.

---

## 6. Analytics & Google Search Console

1. Create a Google Analytics 4 property for `ixhub.in` and set `NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-XXXXXXXXXX`.
2. In Google Search Console, add `https://ixhub.in` as a property, copy the HTML meta verification token into `NEXT_PUBLIC_GSC_VERIFICATION`, redeploy, and submit `https://ixhub.in/sitemap.xml`.

---

## 7. Pre-Launch Legal & Verification Checklist

- [ ] Legal counsel review of `/privacy-policy` and `/terms` (including DPDP minor-consent wording).
- [ ] Update `NEXT_PUBLIC_LEGAL_IS_INCORPORATED` and `NEXT_PUBLIC_LEGAL_REGISTRATION_STATUS` once IXHUB Career Education Private Limited incorporation is confirmed.
- [ ] Configure `NEXT_PUBLIC_CONTACT_EMAIL` and `NEXT_PUBLIC_WHATSAPP_NUMBER`.
- [ ] Upload official Innovexa Hub logo assets and set `NEXT_PUBLIC_BRAND_LOGO_PATH`.
- [ ] Verify end-to-end test submission lands in Google Sheets + Team Email + Private S3 resume bucket.
