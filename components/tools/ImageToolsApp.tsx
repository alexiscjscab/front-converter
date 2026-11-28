"use client";

import { Button } from "@/components/ui/Button";
import { useImageTools } from "@/hooks/useImageTools";
import { ConversionResult } from "./ConversionResult";
import { ConvertOptionsPanel } from "./ConvertOptionsPanel";
import { FileDropzone } from "./FileDropzone";
import { ImageQueue } from "./ImageQueue";
import { PdfOptionsPanel } from "./PdfOptionsPanel";
import { PrivacyNotice } from "./PrivacyNotice";
import { SiteFooter } from "./SiteFooter";
import { StatusMessage } from "./StatusMessage";
import { ToolHeader } from "./ToolHeader";
import { ToolTabs } from "./ToolTabs";
import styles from "@/styles/image-tools.module.css";

export function ImageToolsApp() {
  const tools = useImageTools();
  const {
    mode,
    items,
    pdfOptions,
    targetFormat,
    convertQuality,
    notice,
    processing,
    result,
  } = tools;

  return (
    <main className={styles.page}>
      <ToolHeader />

      <section className={styles.intro}>
        <p className={styles.eyebrow}>SIMPLE. CLARO. A TU MANERA.</p>
        <h1>Tus imágenes,<br className={styles.mobileBreak} /> en el formato que necesitas.</h1>
        <p className={styles.subtitle}>
          Une tus imágenes en un PDF o convierte entre PNG, JPEG y más. Sin complicaciones.
        </p>
      </section>

      <ToolTabs mode={mode} busy={processing} onChange={tools.changeMode} />

      <div className={styles.workspace}>
        <section className={styles.filesPanel} aria-labelledby="files-heading">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.stepLabel}>PASO 1</p>
              <h2 id="files-heading">Añade tus imágenes</h2>
            </div>
            {items.length > 0 && (
              <Button
                className={styles.textButton}
                onClick={tools.resetSelection}
                disabled={processing}
              >
                Reiniciar
              </Button>
            )}
          </div>

          <FileDropzone
            mode={mode}
            busy={processing}
            acceptedExtensions={tools.acceptedExtensions}
            onFiles={tools.addFiles}
          />
          <ImageQueue
            items={items}
            mode={mode}
            busy={processing}
            onRemove={tools.removeItem}
            onMove={tools.moveItem}
            onRotate={tools.rotateItem}
          />
        </section>

        <aside className={styles.settingsPanel} aria-labelledby="settings-heading">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.stepLabel}>PASO 2</p>
              <h2 id="settings-heading">
                {mode === "pdf" ? "Ajusta tu PDF" : "Elige el formato"}
              </h2>
            </div>
          </div>

          {mode === "pdf" ? (
            <PdfOptionsPanel
              options={pdfOptions}
              busy={processing}
              onChange={tools.updatePdfOptions}
            />
          ) : (
            <ConvertOptionsPanel
              format={targetFormat}
              quality={convertQuality}
              busy={processing}
              onFormatChange={tools.setTargetFormat}
              onQualityChange={tools.setConvertQuality}
            />
          )}

          <PrivacyNotice />
          <StatusMessage notice={notice} />
          <Button
            className={styles.submitButton}
            onClick={tools.submit}
            disabled={processing}
            aria-label={
              mode === "pdf"
                ? "Crear PDF con las imágenes seleccionadas"
                : "Convertir imagen al formato seleccionado"
            }
          >
            {processing ? (
              <>
                <span className={styles.spinner} aria-hidden="true" />
                Procesando…
              </>
            ) : mode === "pdf" ? (
              <>Crear PDF <span aria-hidden="true">→</span></>
            ) : (
              <>Convertir imagen <span aria-hidden="true">→</span></>
            )}
          </Button>
          <p className={styles.noFilesHint}>
            {items.length === 0
              ? "Añade imágenes para habilitar tu conversión."
              : mode === "convert" && items.length > 1
                ? "Quita imágenes hasta dejar solo una para convertir."
                : `${items.length} ${items.length === 1 ? "archivo listo" : "archivos listos"} para procesar.`}
          </p>
        </aside>
      </div>

      {result && (
        <ConversionResult
          result={result}
          onDownloadComplete={tools.handleDownloadComplete}
        />
      )}

      <SiteFooter />
    </main>
  );
}
