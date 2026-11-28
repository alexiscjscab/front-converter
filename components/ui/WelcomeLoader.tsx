"use client";

import { useEffect, useState } from "react";
import styles from "@/styles/welcome-loader.module.css";

export function WelcomeLoader() {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const leaveTimer = window.setTimeout(
      () => setLeaving(true),
      reducedMotion ? 0 : 760,
    );
    const hideTimer = window.setTimeout(
      () => setVisible(false),
      reducedMotion ? 50 : 1050,
    );

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`${styles.overlay} ${leaving ? styles.leaving : ""}`}
      role="status"
      aria-label="Cargando Utilia"
      aria-live="polite"
    >
      <div className={styles.welcomeCard}>
        <span className={styles.brandMark} aria-hidden="true">
          <svg viewBox="0 0 64 64" fill="none">
            <path d="M17 10h20l11 11v33H17V10Z" fill="currentColor" />
            <path d="M37 10v11h11" fill="#DCEBE1" />
            <rect x="22" y="29" width="20" height="15" rx="3" fill="#E8F1EC" />
            <circle cx="28" cy="34" r="2" fill="#2E6D5B" />
            <path
              d="m24 41 5-5 4 4 3-3 4 4"
              stroke="#2E6D5B"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <p className={styles.brandName}>utilia<span>.</span></p>
        <p className={styles.message}>Preparando tus herramientas</p>
        <p className={styles.tagline}>Convierte, crea y organiza tus archivos.</p>
        <span className={styles.loader} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </div>
    </div>
  );
}
