import { Button } from "@/components/ui/Button";
import type { ConversionResult } from "@/types/image-tools";
import { formatFileSize, getFileExtension, triggerDownload } from "@/utils/files";
import styles from "@/styles/image-tools.module.css";
import { useLanguage } from "@/i18n/LanguageProvider";

type ConversionResultProps = {
  result: ConversionResult;
  onDownloadComplete: () => void;
};

export function ConversionResult({ result, onDownloadComplete }: ConversionResultProps) {
  const { t } = useLanguage();
  const extension = getFileExtension(result.filename);
  const canPreviewImage = ["png", "jpg", "jpeg", "webp", "gif", "avif"].includes(extension);
  const canPreviewPdf =
    result.blob.type === "application/pdf" || extension === "pdf";

  return (
    <section className={styles.resultCard} aria-label={t("resultReady")}>
      <div className={styles.resultHeading}>
        <div className={styles.resultTitle}>
          <span className={styles.resultCheck} aria-hidden="true">✓</span>
          <div>
            <div className={styles.resultName} title={result.filename}>{result.filename}</div>
            <div className={styles.resultMeta}>{t("readyToDownload", { size: formatFileSize(result.blob.size) })}</div>
          </div>
        </div>
        <Button
          className={styles.downloadButton}
          onClick={() => {
            triggerDownload(result.blob, result.filename);
            onDownloadComplete();
          }}
        >
          <span aria-hidden="true">↓</span> {t("download")}
        </Button>
      </div>
      <div className={styles.previewFrame}>
        {result.kind === "pdf" ? (
          canPreviewPdf ? (
            <iframe src={result.previewUrl} title={t("previewAlt", { name: result.filename })} />
          ) : (
            <div className={styles.resultPdfPlaceholder}>
              <span className={styles.resultPdfIcon} aria-hidden="true">PDF</span>
              <strong>{t("pdfReadyTitle")}</strong>
              <span>{t("pdfReadyHelp")}</span>
            </div>
          )
        ) : canPreviewImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={result.previewUrl} alt={t("previewAlt", { name: result.filename })} />
        ) : (
          <div className={styles.resultPdfPlaceholder}>
            <span className={styles.resultPdfIcon} aria-hidden="true">
              {extension.toUpperCase()}
            </span>
            <strong>{t("imageReadyTitle")}</strong>
            <span>{t("imageReadyHelp")}</span>
          </div>
        )}
      </div>
      <div className={styles.resultFootnote}>
        {t("previewFootnote")}
      </div>
    </section>
  );
}
