import type { ToolMode } from "@/types/image-tools";
import { Button } from "@/components/ui/Button";
import styles from "@/styles/image-tools.module.css";

type ToolTabsProps = {
  mode: ToolMode;
  busy: boolean;
  onChange: (mode: ToolMode) => void;
};

export function ToolTabs({ mode, busy, onChange }: ToolTabsProps) {
  return (
    <nav className={styles.modeTabs} aria-label="Tipo de herramienta">
      <Button
        className={`${styles.modeTab} ${mode === "pdf" ? styles.activeTab : ""}`}
        aria-pressed={mode === "pdf"}
        disabled={busy}
        onClick={() => onChange("pdf")}
      >
        <span className={styles.tabIcon} aria-hidden="true">▤</span>
        Crear un PDF
      </Button>
      <Button
        className={`${styles.modeTab} ${mode === "convert" ? styles.activeTab : ""}`}
        aria-pressed={mode === "convert"}
        disabled={busy}
        onClick={() => onChange("convert")}
      >
        <span className={styles.tabIcon} aria-hidden="true">↗</span>
        Convertir imagen
      </Button>
    </nav>
  );
}
