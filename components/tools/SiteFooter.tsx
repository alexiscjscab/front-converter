import { siteConfig } from "@/config/site";
import styles from "@/styles/image-tools.module.css";
import { useLanguage } from "@/i18n/LanguageProvider";

export function SiteFooter() {
  const { t } = useLanguage();
  return (
    <footer className={styles.footer}>
      <span>{t("footerTagline")}</span>
      <div className={styles.footerCredit}>
        <span>{t("developedBy")}</span>
        <a
          className={styles.footerLink}
          href={siteConfig.profiles.portfolio}
          target="_blank"
          rel="noopener noreferrer"
        >
          {siteConfig.author}
        </a>
        <nav className={styles.profileLinks} aria-label={t("profiles", { name: siteConfig.author })}>
          <a
            className={styles.footerLink}
            href={siteConfig.profiles.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("githubProfile", { name: siteConfig.author })}
          >
            GitHub
          </a>
          <a
            className={styles.footerLink}
            href={siteConfig.profiles.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("linkedinProfile", { name: siteConfig.author })}
          >
            LinkedIn
          </a>
        </nav>
      </div>
    </footer>
  );
}
