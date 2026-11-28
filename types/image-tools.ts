export type ToolMode = "pdf" | "convert";

export type ImageOutputFormat =
  | "png"
  | "jpeg"
  | "webp"
  | "tiff"
  | "gif"
  | "avif";

export type PdfPageSize = "A4" | "letter" | "fit";
export type PdfOrientation = "portrait" | "landscape" | "auto";
export type PdfQuality = "high" | "balanced" | "small";
export type Rotation = 0 | 90 | 180 | 270;

export type PdfOptions = {
  rotations?: Rotation[];
  pageSize?: PdfPageSize;
  orientation?: PdfOrientation;
  quality?: PdfQuality;
  marginMm?: number;
};

export type ImageItem = {
  id: string;
  file: File;
  previewUrl: string;
  rotation: Rotation;
};

export type Notice = {
  kind: "success" | "error" | "info";
  message: string;
  retryable?: boolean;
};

export type ConversionResult = {
  blob: Blob;
  filename: string;
  previewUrl: string;
  kind: "pdf" | "image";
};

export type FileValidationResult = {
  accepted: File[];
  errors: string[];
};
