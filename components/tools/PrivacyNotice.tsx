import styles from "@/styles/image-tools.module.css";
import { useLanguage } from "@/i18n/LanguageProvider";

export function PrivacyNotice() {
  const { t } = useLanguage();
  return (
    <div className={styles.privacyNote}>
      <span className={styles.lockIcon} aria-hidden="true">⌑</span>
      <p>
        <strong>{t("privacyTitle")}</strong>
        {t("privacyContent")}
      </p>
    </div>
  );
}
