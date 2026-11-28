import Link from "next/link";
import styles from "@/styles/image-tools.module.css";

export function ToolHeader() {
  return (
    <header className={styles.header}>
      <Link className={styles.brand} href="/" aria-label="Utilia, inicio">
        <span className={styles.brandMark} aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <path d="M8 5h16v22H8z" stroke="currentColor" strokeWidth="2" />
            <path
              d="m11 21 4-5 3 3 2-2 2 3"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="13" cy="11" r="1.5" fill="currentColor" />
          </svg>
        </span>
        <span>
          utilia<span className={styles.brandDot}>.</span>
        </span>
      </Link>
      <span className={styles.headerNote}>Herramientas para tus imágenes</span>
    </header>
  );
}
