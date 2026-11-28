"use client";

import { Button } from "@/components/ui/Button";
import { useImageTools } from "@/hooks/useImageTools";
import { useLanguage } from "@/i18n/LanguageProvider";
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
  const { t } = useLanguage();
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
        <p className={styles.eyebrow}>{t("eyebrow")}</p>
        <h1>{t("headline")}</h1>
        <p className={styles.subtitle}>{t("subtitle")}</p>
      </section>

      <ToolTabs mode={mode} busy={processing} onChange={tools.changeMode} />

      <div className={styles.workspace}>
        <section className={styles.filesPanel} aria-labelledby="files-heading">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.stepLabel}>{t("stepOne")}</p>
              <h2 id="files-heading">{t("addImages")}</h2>
            </div>
            {items.length > 0 && (
              <Button
                className={styles.textButton}
                onClick={tools.resetSelection}
                disabled={processing}
              >
                {t("reset")}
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
              <p className={styles.stepLabel}>{t("stepTwo")}</p>
              <h2 id="settings-heading">
                {mode === "pdf" ? t("pdfSettings") : t("chooseFormat")}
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
          <StatusMessage notice={notice} onRetry={tools.submit} />
          <Button
            className={styles.submitButton}
            onClick={tools.submit}
            disabled={processing}
            aria-label={
              mode === "pdf"
                ? t("createPdfAccessible")
                : t("convertAccessible")
            }
          >
            {processing ? (
              <>
                <span className={styles.spinner} aria-hidden="true" />
                {t("processing")}
              </>
            ) : mode === "pdf" ? (
              <>{t("createPdfAction")} <span aria-hidden="true">→</span></>
            ) : (
              <>{t("convertAction")} <span aria-hidden="true">→</span></>
            )}
          </Button>
          <p className={styles.noFilesHint}>
            {items.length === 0
              ? t("addImagesHint")
              : mode === "convert" && items.length > 1
                ? t("singleImageHint")
                : items.length === 1
                  ? t("oneFileReady", { count: items.length })
                  : t("manyFilesReady", { count: items.length })}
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
