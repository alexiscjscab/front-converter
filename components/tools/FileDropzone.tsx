"use client";

import { ChangeEvent, DragEvent } from "react";
import styles from "@/styles/image-tools.module.css";
import type { ToolMode } from "@/types/image-tools";

type FileDropzoneProps = {
  mode: ToolMode;
  busy: boolean;
  acceptedExtensions: string;
  onFiles: (files: FileList | File[]) => void;
};

export function FileDropzone({
  mode,
  busy,
  acceptedExtensions,
  onFiles,
}: FileDropzoneProps) {
  const description =
    mode === "pdf"
      ? "JPG, PNG, WebP, TIFF, GIF estático o AVIF · hasta 10 imágenes · 15 MB por archivo"
      : "JPG, PNG, WebP, TIFF, GIF estático o AVIF · una imagen · 15 MB";

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) onFiles(event.target.files);
    event.target.value = "";
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    if (!busy) onFiles(event.dataTransfer.files);
  }

  return (
    <label
      className={`${styles.dropzone} ${busy ? styles.disabled : ""}`}
      onDragOver={(event) => event.preventDefault()}
      onDrop={onDrop}
    >
      <input
        className={styles.fileInput}
        type="file"
        accept={acceptedExtensions}
        multiple={mode === "pdf"}
        onChange={onChange}
        disabled={busy}
        aria-label={mode === "pdf" ? "Seleccionar imágenes" : "Seleccionar una imagen"}
      />
      <span className={styles.uploadIcon} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14v5h14v-5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className={styles.dropTitle}>Arrastra tus imágenes aquí</span>
      <span className={styles.dropSub}>
        o <span className={styles.browseText}>explora tus archivos</span>
      </span>
      <span className={styles.fileHint}>{description}</span>
    </label>
  );
}
