import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_EXTENSIONS = new Set([".pdf", ".doc", ".docx"]);
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export type ResumeStorageProvider = "none" | "s3" | "local_private";

export interface ResumeCapabilities {
  enabled: boolean;
  provider: ResumeStorageProvider;
  maxSizeBytes: number;
  acceptedExtensions: string[];
}

export function getResumeCapabilities(): ResumeCapabilities {
  const configured = (process.env.RESUME_STORAGE_PROVIDER || "none").trim();

  if (configured === "s3") {
    const hasS3Creds = Boolean(
      process.env.RESUME_S3_BUCKET &&
        process.env.RESUME_S3_REGION &&
        process.env.RESUME_S3_ACCESS_KEY_ID &&
        process.env.RESUME_S3_SECRET_ACCESS_KEY
    );
    return {
      enabled: hasS3Creds,
      provider: hasS3Creds ? "s3" : "none",
      maxSizeBytes: MAX_RESUME_BYTES,
      acceptedExtensions: [".pdf", ".doc", ".docx"],
    };
  }

  if (configured === "local_private") {
    return {
      enabled: true,
      provider: "local_private",
      maxSizeBytes: MAX_RESUME_BYTES,
      acceptedExtensions: [".pdf", ".doc", ".docx"],
    };
  }

  return {
    enabled: false,
    provider: "none",
    maxSizeBytes: MAX_RESUME_BYTES,
    acceptedExtensions: [".pdf", ".doc", ".docx"],
  };
}

function hasValidMagicBytes(buffer: Buffer, ext: string): boolean {
  if (buffer.length < 4) return false;
  if (ext === ".pdf") {
    return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
  }
  if (ext === ".docx") {
    // ZIP archive header PK\x03\x04
    return (
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04
    );
  }
  if (ext === ".doc") {
    // OLE2 Compound File header D0 CF 11 E0
    return (
      buffer[0] === 0xd0 &&
      buffer[1] === 0xcf &&
      buffer[2] === 0x11 &&
      buffer[3] === 0xe0
    );
  }
  return false;
}

export function validateResumeFileMeta(
  fileName: string,
  mimeType: string,
  buffer: Buffer
): { valid: true; ext: string } | { valid: false; reason: string } {
  const ext = path.extname(fileName).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      reason: "Only PDF, DOC, and DOCX resume files are accepted.",
    };
  }

  if (mimeType && !ALLOWED_MIME_TYPES.has(mimeType)) {
    return {
      valid: false,
      reason: "Unsupported file MIME type for resume upload.",
    };
  }

  if (buffer.length === 0 || buffer.length > MAX_RESUME_BYTES) {
    return {
      valid: false,
      reason: "Resume file must be between 1 byte and 5 MB.",
    };
  }

  if (!hasValidMagicBytes(buffer, ext)) {
    return {
      valid: false,
      reason: "File contents do not match the declared document format.",
    };
  }

  return { valid: true, ext };
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data).digest();
}

async function uploadPrivateS3Object(
  key: string,
  buffer: Buffer,
  contentType: string
): Promise<string> {
  const bucket = process.env.RESUME_S3_BUCKET!;
  const region = process.env.RESUME_S3_REGION!;
  const accessKeyId = process.env.RESUME_S3_ACCESS_KEY_ID!;
  const secretAccessKey = process.env.RESUME_S3_SECRET_ACCESS_KEY!;
  const customEndpoint = process.env.RESUME_S3_ENDPOINT?.replace(/\/$/, "");

  const host = customEndpoint
    ? new URL(customEndpoint).host
    : `${bucket}.s3.${region}.amazonaws.com`;
  const url = customEndpoint
    ? `${customEndpoint}/${bucket}/${key}`
    : `https://${host}/${key}`;
  const canonicalUri = customEndpoint ? `/${bucket}/${key}` : `/${key}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256Hex(buffer);

  const canonicalHeaders =
    `content-type:${contentType}\n` +
    `host:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";

  const canonicalRequest = [
    "PUT",
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, "s3");
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign)
    .digest("hex");

  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const response = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": contentType,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
      Authorization: authorization,
    },
    body: new Uint8Array(buffer),
  });

  if (!response.ok) {
    throw new Error(`Private resume upload failed with status ${response.status}`);
  }

  return `storage://s3/${bucket}/${key}`;
}

export async function storePrivateResume(
  file: File,
  enquiryType: string
): Promise<{ stored: boolean; reference: string }> {
  const capabilities = getResumeCapabilities();
  if (!capabilities.enabled) {
    throw new Error(
      "Resume upload is temporarily unavailable because private file storage is not configured."
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const validation = validateResumeFileMeta(file.name, file.type, buffer);
  if (!validation.valid) {
    throw new Error(validation.reason);
  }

  const datePrefix = new Date().toISOString().slice(0, 10);
  const safeId = crypto.randomUUID();
  const objectKey = `resumes/${enquiryType}/${datePrefix}/${safeId}${validation.ext}`;

  if (capabilities.provider === "s3") {
    const ref = await uploadPrivateS3Object(
      objectKey,
      buffer,
      file.type || "application/octet-stream"
    );
    return { stored: true, reference: ref };
  }

  // local_private: stored outside /public with restrictive permissions
  const baseDir =
    process.env.RESUME_LOCAL_PRIVATE_DIR ||
    path.join(process.cwd(), ".private_uploads");
  const targetPath = path.join(baseDir, objectKey);
  await fs.mkdir(path.dirname(targetPath), { recursive: true, mode: 0o700 });
  await fs.writeFile(targetPath, buffer, { mode: 0o600 });

  return {
    stored: true,
    reference: `storage://local-private/${objectKey}`,
  };
}
