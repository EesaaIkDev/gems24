import { base44 } from "@/api/base44Client";

// Certificate uploads: seller-provided lab reports attached to a listing.
// Files go to Base44 *private* storage — the stored `file_uri` is not a URL
// and cannot be fetched directly. Viewing always goes through the
// `certFileUrl` backend function, which mints a short-lived signed URL only
// for certificates attached to a listing (or for authenticated owners).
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
  return EXT_MIME[ext] ? (ext === "jpeg" ? "jpg" : ext) : null;
}

/** Returns an error message, or null when the file is acceptable. */
export function certFileError(file) {
  if (!file) return "No file selected.";
  const kind = certKind(file.type, file.name);
  if (!kind) return "Certificates must be a PDF, JPG or PNG file.";
  if (file.size > CERT_MAX_BYTES) return `File is too large — maximum ${CERT_MAX_MB} MB.`;
  return null;
}

/** Upload a certificate to private storage; returns the file_uri. */
export async function uploadCertificateFile(file) {
  const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
  return file_uri;
}

/** Mint a temporary signed URL for a private certificate file. */
export async function resolveCertUrl(file_uri, listing_id) {
  const { data } = await base44.functions.invoke("certFileUrl", {
    file_uri,
    ...(listing_id ? { listing_id } : {}),
  });
  return data?.signed_url || null;
}

/** Public, neutral metadata persisted on the listing. Never claims verification. */
export function certSummary(cert) {
  return {
    file_uri: cert.file_uri || "",
    file_name: cert.file_name || "",
    mime_type: cert.mime_type || "",
    file_size: cert.file_size || 0,
    lab: cert.lab || "",
    report_number: cert.report_number || "",
    report_date: cert.report_date || "",
    uploaded_at: cert.uploaded_at || new Date().toISOString(),
  };
}

/** A ready upload-queue item → the neutral display/payload shape. */
export function certDisplay(item) {
  const meta = item.meta || {};
  return {
    file_uri: item.url || "",
    file_name: item.name || "",
    mime_type: item.type || "",
    file_size: item.size || 0,
    lab: meta.lab === "Other" ? meta.lab_name || "Other" : meta.lab || "",
    report_number: meta.report_number || "",
    report_date: meta.report_date || "",
    uploaded_at: meta.uploaded_at || "",
  };
}

/** Ready upload-queue items → certificates payload for create/update. */
export function certsPayload(items) {
  return (items || [])
    .filter((it) => it.status === "ready" && it.url)
    .map((it) => certSummary(certDisplay(it)));
}

/** A stored listing certificate → metadata fields for the edit form. */
export function certToMeta(cert) {
  const lab = cert?.lab || "";
  const known = LABORATORIES.includes(lab);
  return {
    lab: lab ? (known ? lab : "Other") : "",
    lab_name: lab && !known ? lab : "",
    report_number: cert?.report_number || "",
    report_date: cert?.report_date || "",
  };
}
