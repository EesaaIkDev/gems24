import { toast } from "@/components/ui/use-toast";
import { base44 } from "@/api/base44Client";

const MAX_MB = 15;
export const PHOTO_MAX_BYTES = MAX_MB * 1024 * 1024;
const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/**
 * Returns the file renamed with a standard image ending (the server only
 * accepts .jpg/.jpeg/.png/.webp photos), or null after warning the user when
 * it isn't a JPG, PNG or WebP photo under the size limit.
 */
export function toPhotoFile(file) {
  const ext = EXT[file?.type];
  if (!ext) {
    toast({ title: "Only photos can be uploaded", description: "Please choose a JPG, PNG or WebP image." });
    return null;
  }
  if (file.size > MAX_MB * 1024 * 1024) {
    toast({ title: "Photo is too large", description: `Please choose a photo under ${MAX_MB} MB.` });
    return null;
  }
  return new File([file], `photo.${ext}`, { type: file.type });
}

/** Validation message for the listing studio, or null when acceptable. */
export function photoFileError(file) {
  if (!file) return "No file selected.";
  if (!EXT[file.type]) return "Only JPG, PNG or WebP photos can be uploaded.";
  if (file.size > PHOTO_MAX_BYTES) return `Photo is too large — maximum ${MAX_MB} MB.`;
  return null;
}

/** Upload a photo, renamed to a server-accepted extension. Returns the file URL. */
export async function uploadPhotoFile(file) {
  const safe = toPhotoFile(file) || file;
  const { file_url } = await base44.integrations.Core.UploadFile({ file: safe });
  return file_url;
}