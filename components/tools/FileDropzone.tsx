"use client";

import { ChangeEvent, DragEvent } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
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
  const { t } = useLanguage();
  const description =
    mode === "pdf"
      ? t("pdfDropDescription")
      : t("imageDropDescription");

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
        aria-label={mode === "pdf" ? t("selectImages") : t("selectImage")}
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
      <span className={styles.dropTitle}>{t("dropTitle")}</span>
      <span className={styles.dropSub}>
        {t("dropOr")} <span className={styles.browseText}>{t("browseFiles")}</span>
      </span>
      <span className={styles.fileHint}>{description}</span>
    </label>
  );
}
