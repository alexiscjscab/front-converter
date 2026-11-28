import type { Notice } from "@/types/image-tools";
import styles from "@/styles/image-tools.module.css";

type StatusMessageProps = {
  notice: Notice | null;
};

export function StatusMessage({ notice }: StatusMessageProps) {
  if (!notice) return null;
  return (
    <div
      className={`${styles.notice} ${styles[`notice_${notice.kind}`]}`}
      role={notice.kind === "error" ? "alert" : "status"}
      aria-live="polite"
    >
      <span aria-hidden="true">
        {notice.kind === "success" ? "✓" : notice.kind === "error" ? "!" : "·"}
      </span>
      {notice.message}
    </div>
  );
}
