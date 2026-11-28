import type { FileValidationResult, ToolMode } from "@/types/image-tools";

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
): FileValidationResult {
  const errors: string[] = [];
  const valid: File[] = [];
  const maxCount = mode === "pdf" ? MAX_PDF_FILES : 1;

  for (const file of files) {
    if (!extensionPattern.test(file.name) || forbiddenImageTypes.has(file.type)) {
      errors.push(`${file.name}: formato no compatible. No se admiten SVG ni BMP.`);
    } else if (file.size > MAX_FILE_SIZE_BYTES) {
      errors.push(`${file.name}: supera el límite de 15 MB.`);
    } else {
      valid.push(file);
    }
  }

  if (mode === "convert" && valid.length > 1) {
    return {
      accepted: [],
      errors: ["La conversión admite una imagen por vez."],
    };
  }

  const availableSlots = mode === "pdf" ? Math.max(0, maxCount - currentCount) : 1;
  if (valid.length > availableSlots) {
    errors.push(
      mode === "pdf"
        ? `El máximo es ${MAX_PDF_FILES} imágenes por PDF.`
        : "La conversión admite una imagen por vez.",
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
