import type { Notice } from "@/types/image-tools";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/i18n/LanguageProvider";
import styles from "@/styles/image-tools.module.css";

type StatusMessageProps = {
  notice: Notice | null;
  onRetry: () => void;
};

export function StatusMessage({ notice, onRetry }: StatusMessageProps) {
  const { t } = useLanguage();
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
      {notice.retryable && (
        <Button className={styles.retryButton} onClick={onRetry}>
          {t("retry")}
        </Button>
      )}
    </div>
  );
}
