import { base44 } from "@/api/base44Client";

// Certificate uploads: seller-provided lab reports attached to a listing.
// These limits are intentionally conservative and surfaced to the user.
export const CERT_MAX_MB = 15;
export const CERT_MAX_COUNT = 5;
export const CERT_MAX_BYTES = CERT_MAX_MB * 1024 * 1024;

export const CERT_ACCEPT = ".pdf,.jpg,.jpeg,.png,image/jpeg,image/png,application/pdf";

export const LABORATORIES = [
  "GIA",
  "GRS",
  "Gübelin",
  "SSEF",
  "AGL",
  "Lotus Gemology",
  "GIT",
  "NGJA Sri Lanka",
  "Other",
];

const EXT_MIME = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
};

export function certKind(mime, name = "") {
  if (mime === "application/pdf") return "pdf";
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/png") return "png";
  const ext = (name.split(".").pop() || "").toLowerCase();
  return EXT_MIME[ext] ? ext === "jpeg" ? "jpg" : ext : null;
}

/** Returns an error message, or null when the file is acceptable. */
export function certFileError(file) {
  if (!file) return "No file selected.";
  const kind = certKind(file.type, file.name);
  if (!kind) return "Certificates must be a PDF, JPG or PNG file.";
  if (file.size > CERT_MAX_BYTES) return `File is too large — maximum ${CERT_MAX_MB} MB.`;
  return null;
}

/** Upload a certificate file to Base44 storage; returns the file URL. */
export async function uploadCertificateFile(file) {
  const { file_url } = await base44.integrations.Core.UploadFile({ file });
  return file_url;
}

/** Public, neutral metadata persisted on the listing. Never claims verification. */
export function certSummary(cert) {
  return {
    file_url: cert.file_url,
    file_name: cert.file_name || "",
    mime_type: cert.mime_type || "",
    file_size: cert.file_size || 0,
    lab: cert.lab || "",
    report_number: cert.report_number || "",
    report_date: cert.report_date || "",
    uploaded_at: cert.uploaded_at || new Date().toISOString(),
  };
}
