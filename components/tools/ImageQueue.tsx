import { Button } from "@/components/ui/Button";
import type { ImageItem } from "@/types/image-tools";
import { formatFileSize } from "@/utils/files";
import { useLanguage } from "@/i18n/LanguageProvider";
import styles from "@/styles/image-tools.module.css";

type ImageQueueProps = {
  items: ImageItem[];
  mode: "pdf" | "convert";
  busy: boolean;
  onRemove: (id: string) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onRotate: (id: string) => void;
};

export function ImageQueue({
  items,
  mode,
  busy,
  onRemove,
  onMove,
  onRotate,
}: ImageQueueProps) {
  const { t } = useLanguage();
  if (items.length === 0) {
    return (
      <div className={styles.emptyState}>
        <span className={styles.emptyGlyph} aria-hidden="true">✳</span>
        <p>{t("emptyQueueTitle")}</p>
        <span>{t("emptyQueueHelp")}</span>
      </div>
    );
  }

  return (
    <div className={styles.fileList}>
      <div className={styles.listHeader}>
        <span>
          {items.length === 1
            ? t("oneImageSelected", { count: items.length })
            : t("manyImagesSelected", { count: items.length })}
        </span>
        <span>{t("documentOrder")}</span>
      </div>
      <ol className={styles.imageList} aria-label={t("imageListLabel")}>
        {items.map((item, index) => (
          <li className={styles.imageRow} key={item.id}>
            <span className={styles.orderNumber}>{String(index + 1).padStart(2, "0")}</span>
            <span className={styles.thumbnail}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.previewUrl} alt="" style={{ transform: `rotate(${item.rotation}deg)` }} />
            </span>
            <span className={styles.fileDetails}>
              <span className={styles.fileName} title={item.file.name}>{item.file.name}</span>
              <span className={styles.fileSize}>{formatFileSize(item.file.size)}</span>
            </span>
            <div className={styles.rowActions}>
              {mode === "pdf" && (
                <>
                  <Button
                    className={styles.iconButton}
                    aria-label={t("rotateFile", { name: item.file.name })}
                    title={t("rotateTitle")}
                    onClick={() => onRotate(item.id)}
                    disabled={busy}
                  >↻</Button>
                  <Button
                    className={styles.iconButton}
                    aria-label={t("moveUp", { name: item.file.name })}
                    title={t("moveUpTitle")}
                    onClick={() => onMove(index, -1)}
                    disabled={busy || index === 0}
                  >↑</Button>
                  <Button
                    className={styles.iconButton}
                    aria-label={t("moveDown", { name: item.file.name })}
                    title={t("moveDownTitle")}
                    onClick={() => onMove(index, 1)}
                    disabled={busy || index === items.length - 1}
                  >↓</Button>
                </>
              )}
              <Button
                className={`${styles.iconButton} ${styles.removeButton}`}
                aria-label={t("removeFile", { name: item.file.name })}
                title={t("removeTitle")}
                onClick={() => onRemove(item.id)}
                disabled={busy}
              >×</Button>
            </div>
          </li>
        ))}
      </ol>
      {mode === "pdf" && (
        <p className={styles.reorderHint}>{t("reorderHelp")}</p>
      )}
    </div>
  );
}
