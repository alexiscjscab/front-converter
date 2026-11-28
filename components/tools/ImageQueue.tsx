import { Button } from "@/components/ui/Button";
import type { ImageItem } from "@/types/image-tools";
import { formatFileSize } from "@/utils/files";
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
  if (items.length === 0) {
    return (
      <div className={styles.emptyState}>
        <span className={styles.emptyGlyph} aria-hidden="true">✳</span>
        <p>Tus imágenes aparecerán aquí</p>
        <span>El orden que elijas será el orden de las páginas.</span>
      </div>
    );
  }

  return (
    <div className={styles.fileList}>
      <div className={styles.listHeader}>
        <span>
          {items.length} {items.length === 1 ? "imagen seleccionada" : "imágenes seleccionadas"}
        </span>
        <span>Orden del documento</span>
      </div>
      <ol className={styles.imageList} aria-label="Imágenes seleccionadas">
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
                    aria-label={`Girar ${item.file.name} 90 grados`}
                    title="Girar 90°"
                    onClick={() => onRotate(item.id)}
                    disabled={busy}
                  >↻</Button>
                  <Button
                    className={styles.iconButton}
                    aria-label={`Mover ${item.file.name} hacia arriba`}
                    title="Mover arriba"
                    onClick={() => onMove(index, -1)}
                    disabled={busy || index === 0}
                  >↑</Button>
                  <Button
                    className={styles.iconButton}
                    aria-label={`Mover ${item.file.name} hacia abajo`}
                    title="Mover abajo"
                    onClick={() => onMove(index, 1)}
                    disabled={busy || index === items.length - 1}
                  >↓</Button>
                </>
              )}
              <Button
                className={`${styles.iconButton} ${styles.removeButton}`}
                aria-label={`Quitar ${item.file.name}`}
                title="Quitar imagen"
                onClick={() => onRemove(item.id)}
                disabled={busy}
              >×</Button>
            </div>
          </li>
        ))}
      </ol>
      {mode === "pdf" && (
        <p className={styles.reorderHint}>Usa las flechas para cambiar el orden de las páginas.</p>
      )}
    </div>
  );
}
