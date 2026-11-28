import styles from "@/styles/image-tools.module.css";

export function PrivacyNotice() {
  return (
    <div className={styles.privacyNote}>
      <span className={styles.lockIcon} aria-hidden="true">⌑</span>
      <p>
        <strong>Antes de continuar</strong>
        Tus imágenes se enviarán al servidor para procesarlas. El frontend no controla cuánto tiempo las conserva el servidor.
      </p>
    </div>
  );
}
