import { Button } from "@/components/ui/Button";
import type { ConversionResult } from "@/types/image-tools";
import { formatFileSize, getFileExtension, triggerDownload } from "@/utils/files";
import styles from "@/styles/image-tools.module.css";

type ConversionResultProps = {
  result: ConversionResult;
  onDownloadComplete: () => void;
};

export function ConversionResult({ result, onDownloadComplete }: ConversionResultProps) {
  const extension = getFileExtension(result.filename);
  const canPreviewImage = ["png", "jpg", "jpeg", "webp", "gif", "avif"].includes(extension);
  const canPreviewPdf =
    result.blob.type === "application/pdf" || extension === "pdf";

  return (
    <section className={styles.resultCard} aria-label="Resultado listo">
      <div className={styles.resultHeading}>
        <div className={styles.resultTitle}>
          <span className={styles.resultCheck} aria-hidden="true">✓</span>
          <div>
            <div className={styles.resultName} title={result.filename}>{result.filename}</div>
            <div className={styles.resultMeta}>Listo para descargar · {formatFileSize(result.blob.size)}</div>
          </div>
        </div>
        <Button
          className={styles.downloadButton}
          onClick={() => {
            triggerDownload(result.blob, result.filename);
            onDownloadComplete();
          }}
        >
          <span aria-hidden="true">↓</span> Descargar
        </Button>
      </div>
      <div className={styles.previewFrame}>
        {result.kind === "pdf" ? (
          canPreviewPdf ? (
            <iframe src={result.previewUrl} title={`Vista previa de ${result.filename}`} />
          ) : (
            <div className={styles.resultPdfPlaceholder}>
              <span className={styles.resultPdfIcon} aria-hidden="true">PDF</span>
              <strong>Tu documento está preparado</strong>
              <span>Descárgalo para abrirlo en tu lector de PDF.</span>
            </div>
          )
        ) : canPreviewImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={result.previewUrl} alt={`Vista previa de ${result.filename}`} />
        ) : (
          <div className={styles.resultPdfPlaceholder}>
            <span className={styles.resultPdfIcon} aria-hidden="true">
              {extension.toUpperCase()}
            </span>
            <strong>Tu imagen está preparada</strong>
            <span>Descárgala para abrirla en una aplicación compatible.</span>
          </div>
        )}
      </div>
      <div className={styles.resultFootnote}>
        La vista previa se genera con la respuesta recibida del servidor.
      </div>
    </section>
  );
}
