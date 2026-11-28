import { siteConfig } from "@/config/site";
import styles from "@/styles/image-tools.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <span>Hecho para que convertir sea sencillo.</span>
      <div className={styles.footerCredit}>
        <span>Desarrollado por</span>
        <a
          className={styles.footerLink}
          href={siteConfig.profiles.portfolio}
          target="_blank"
          rel="noopener noreferrer"
        >
          {siteConfig.author}
        </a>
        <nav className={styles.profileLinks} aria-label={`Perfiles de ${siteConfig.author}`}>
          <a
            className={styles.footerLink}
            href={siteConfig.profiles.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`GitHub de ${siteConfig.author}`}
          >
            GitHub
          </a>
          <a
            className={styles.footerLink}
            href={siteConfig.profiles.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`LinkedIn de ${siteConfig.author}`}
          >
            LinkedIn
          </a>
        </nav>
      </div>
    </footer>
  );
}
