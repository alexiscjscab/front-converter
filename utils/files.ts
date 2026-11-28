import type { FileValidationResult, ToolMode } from "@/types/image-tools";
import { getMessage, Language } from "@/i18n/messages";

export const MAX_PDF_FILES = 10;
export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;
export const ACCEPTED_IMAGE_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".tif",
  ".tiff",
  ".gif",
  ".avif",
];
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/tiff",
  "image/gif",
  "image/avif",
];

const extensionPattern = /\.(jpe?g|png|webp|tiff?|gif|avif)$/i;
const forbiddenImageTypes = new Set(["image/svg+xml", "image/bmp", "image/x-ms-bmp"]);

export function validateImageFiles(
  files: File[],
  mode: ToolMode,
  currentCount: number,
  language: Language = "es",
): FileValidationResult {
  const errors: string[] = [];
  const valid: File[] = [];
  const maxCount = mode === "pdf" ? MAX_PDF_FILES : 1;

  for (const file of files) {
    if (!extensionPattern.test(file.name) || forbiddenImageTypes.has(file.type)) {
      errors.push(getMessage(language, "unsupportedFile", { name: file.name }));
    } else if (file.size > MAX_FILE_SIZE_BYTES) {
      errors.push(getMessage(language, "oversizedFile", { name: file.name }));
    } else {
      valid.push(file);
    }
  }

  if (mode === "convert" && valid.length > 1) {
    return {
      accepted: [],
      errors: [getMessage(language, "oneImageLimit")],
    };
  }

  const availableSlots = mode === "pdf" ? Math.max(0, maxCount - currentCount) : 1;
  if (valid.length > availableSlots) {
    errors.push(
      mode === "pdf"
        ? getMessage(language, "pdfImageLimit")
        : getMessage(language, "oneImageLimit"),
    );
  }

  return {
    accepted: valid.slice(0, availableSlots),
    errors,
  };
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function makeOutputFilename(originalName: string, format: string) {
  const safeName =
    originalName
      .replace(/\.[^.]+$/, "")
      .replace(/[\\/:*?"<>|]+/g, "_")
      .trim() || "imagen";
  const extension = format === "jpeg" ? "jpg" : format;
  return `${safeName}.${extension}`;
}

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function getFileExtension(filename: string) {
  return filename.split(".").pop()?.toLowerCase() ?? "";
}
